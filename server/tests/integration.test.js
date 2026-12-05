const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const bcrypt = require("bcrypt");
const app = require("../src/app");
const pool = require("../src/config/db");
const { ensureDatabaseReady } = require("../db/bootstrap");

let server;
let baseUrl;

const TEST_PASS = "test-pass-1234";
const TEST_EMAILS = {
  clinic: "it-clinic@example.test",
  legal: "it-legal@example.test",
  coord: "it-coord@example.test",
  admin: "it-admin@example.test",
  regClinic: "it-akaky-clinic@example.test",
};
const createdOrgIds = [];

async function req(path, { method = "GET", body, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, headers: res.headers, data };
}

async function createTestOrgWithStaff({ name, areaId, services, email, passHash }) {
  const orgRes = await pool.query(
    `INSERT INTO organizations (name, description, contact_phone, contact_email, verification_status, verified_at, is_available)
     VALUES ($1, 'Integration test provider', '+251 11 555 0000', $2, 'verified', NOW(), TRUE)
     RETURNING id`,
    [name, email]
  );
  const orgId = orgRes.rows[0].id;
  createdOrgIds.push(orgId);

  for (const service of services) {
    await pool.query(
      `INSERT INTO organization_services (organization_id, service_type) VALUES ($1, $2)`,
      [orgId, service]
    );
  }
  await pool.query(
    `INSERT INTO organization_areas (organization_id, area_id) VALUES ($1, $2)`,
    [orgId, areaId]
  );
  await pool.query(
    `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
     VALUES ($1, $2, $3, 'org_staff', $4)`,
    [`${name} Staff`, email, passHash, orgId]
  );
  return orgId;
}

test.before(async () => {
  await ensureDatabaseReady();

  // Clean up any leftover fixtures from an interrupted run
  const allEmails = Object.values(TEST_EMAILS);
  await pool.query(`DELETE FROM audit_logs WHERE actor_label = ANY($1)`, [allEmails]);
  await pool.query(`DELETE FROM staff_users WHERE email = ANY($1)`, [allEmails]);

  const passHash = await bcrypt.hash(TEST_PASS, 10);
  const boleRes = await pool.query(`SELECT id FROM areas WHERE name = 'Bole' LIMIT 1`);
  const boleId = boleRes.rows[0].id;

  await createTestOrgWithStaff({
    name: "IT Clinic Bole",
    areaId: boleId,
    services: ["medical"],
    email: TEST_EMAILS.clinic,
    passHash,
  });
  await createTestOrgWithStaff({
    name: "IT Legal Aid Bole",
    areaId: boleId,
    services: ["legal"],
    email: TEST_EMAILS.legal,
    passHash,
  });

  await pool.query(
    `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
     VALUES
       ('IT Coordinator', $1, $3, 'coordinator', NULL),
       ('IT Admin', $2, $3, 'admin', NULL)`,
    [TEST_EMAILS.coord, TEST_EMAILS.admin, passHash]
  );

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  const allEmails = Object.values(TEST_EMAILS);
  if (createdOrgIds.length > 0) {
    await pool.query(`DELETE FROM referrals WHERE organization_id = ANY($1)`, [createdOrgIds]);
  }
  await pool.query(`DELETE FROM audit_logs WHERE actor_label = ANY($1)`, [allEmails]);
  await pool.query(`DELETE FROM staff_users WHERE email = ANY($1)`, [allEmails]);
  if (createdOrgIds.length > 0) {
    await pool.query(`DELETE FROM organizations WHERE id = ANY($1)`, [createdOrgIds]);
  }
  await pool.end();
});

test("1. Full survivor intake, consent, deferred contact, org lifecycle, isolation, withdrawal, and deletion", async () => {
  const health = await req("/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const meta = await req("/meta");
  assert.equal(meta.status, 200);
  assert.ok(meta.data.areas.length >= 10);
  assert.equal(meta.data.categories.length, 8);
  assert.ok(meta.data.categories.every((c) => c.label_en && c.label_am));

  const bole = meta.data.areas.find((a) => a.name === "Bole");
  assert.ok(bole);

  const createRes = await req("/reports", {
    method: "POST",
    body: {
      categoryId: null,
      description: "Need confidential clinic support.",
      images: [{ name: "doc.png", dataUrl: "data:image/png;base64,iVBORw0KGgo=" }],
      areaId: bole.id,
      services: ["medical", "legal"],
      language: "am",
      pin: "654321",
    },
  });
  assert.equal(createRes.status, 201);
  assert.match(createRes.data.caseCode, /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}$/);
  assert.equal(createRes.data.needsCoordinator, false);

  const medMatch = createRes.data.matches.find((m) => m.service === "medical");
  const legalMatch = createRes.data.matches.find((m) => m.service === "legal");
  const orgAId = medMatch.organizations.find((o) => o.name === "IT Clinic Bole").id;
  const orgBId = legalMatch.organizations.find((o) => o.name === "IT Legal Aid Bole").id;
  const survivorHeaders = { Authorization: `Bearer ${createRes.data.token}` };

  const refRes = await req("/reports/me/referrals", {
    method: "POST",
    headers: survivorHeaders,
    body: {
      selections: [
        {
          organizationId: orgAId,
          service: "medical",
          consent: { area: true, category: false, description: true, images: true, contact: false },
        },
        {
          organizationId: orgBId,
          service: "legal",
          consent: { area: true, category: false, description: false, images: false, contact: false },
        },
      ],
    },
  });
  assert.equal(refRes.status, 201);
  assert.equal(refRes.data.createdCount, 2);

  // Org A & Org B login
  const orgALogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.clinic, password: TEST_PASS },
  });
  assert.equal(orgALogin.status, 200);
  const orgACookie = orgALogin.headers.get("set-cookie").split(";")[0];

  const orgBLogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.legal, password: TEST_PASS },
  });
  assert.equal(orgBLogin.status, 200);
  const orgBCookie = orgBLogin.headers.get("set-cookie").split(";")[0];

  const orgARefs = await req("/org/referrals", { headers: { Cookie: orgACookie } });
  const latestRef = orgARefs.data[0];

  // Cross-org isolation: Org B cannot read Org A's referral
  const crossOrg = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgBCookie } });
  assert.equal(crossOrg.status, 404);

  const orgDetail = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgACookie } });
  assert.equal(orgDetail.status, 200);
  assert.equal(orgDetail.data.description, "Need confidential clinic support.");
  assert.equal(orgDetail.data.images.length, 1);
  assert.equal(orgDetail.data.category, null);
  assert.equal(orgDetail.data.contactValue, null);

  // Org A accepts -> in_progress
  const acceptRes = await req(`/org/referrals/${latestRef.id}`, {
    method: "PATCH",
    headers: { Cookie: orgACookie },
    body: { action: "accept", note: "Ready to assist." },
  });
  assert.equal(acceptRes.data.status, "accepted");

  const inProg = await req(`/org/referrals/${latestRef.id}/status`, {
    method: "PATCH",
    headers: { Cookie: orgACookie },
    body: { status: "in_progress", note: "Intake started" },
  });
  assert.equal(inProg.data.status, "in_progress");

  // Org profile get
  const prof = await req("/org/profile", { headers: { Cookie: orgACookie } });
  assert.equal(prof.status, 200);
  assert.ok(Array.isArray(prof.data.services));

  // Survivor logs back in & shares deferred contact
  const sLogin = await req("/reports/login", {
    method: "POST",
    body: { caseCode: createRes.data.caseCode, pin: "654321" },
  });
  assert.equal(sLogin.status, 200);
  const sHeaders2 = { Authorization: `Bearer ${sLogin.data.token}` };

  const myCase = await req("/reports/me", { headers: sHeaders2 });
  assert.equal(myCase.data.description, "Need confidential clinic support.");
  assert.equal(myCase.data.images.length, 1);
  const medRef = myCase.data.referrals.find((r) => r.service === "medical");
  assert.equal(medRef.hasSharedContact, false);
  assert.ok(Array.isArray(medRef.events) && medRef.events.length >= 2);

  const shareContact = await req(`/reports/me/referrals/${medRef.id}/contact`, {
    method: "PATCH",
    headers: sHeaders2,
    body: { contactMethod: "phone", contactValue: "+251 911 000 999" },
  });
  assert.equal(shareContact.status, 200);

  const orgDetailAfter = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgACookie } });
  assert.equal(orgDetailAfter.data.contactValue, "+251 911 000 999");

  // Withdraw consent -> Org A gets 404
  await req(`/reports/me/referrals/${medRef.id}/consent`, { method: "DELETE", headers: sHeaders2 });
  const orgAfterWithdraw = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgACookie } });
  assert.equal(orgAfterWithdraw.status, 404);

  // Delete report
  const delRes = await req("/reports/me", { method: "DELETE", headers: sHeaders2 });
  assert.equal(delRes.status, 200);
});

test("2. Coordinator fallback proposal + survivor consent + PIN lockout + Admin org registration & verification", async () => {
  const meta = await req("/meta");
  const akaky = meta.data.areas.find((a) => a.name === "Akaky Kaliti");

  const fallbackCreate = await req("/reports", {
    method: "POST",
    body: {
      areaId: akaky.id,
      services: ["medical"],
      language: "en",
      pin: "998877",
      description: "SECRET DESCRIPTION COORDINATOR MUST NOT SEE",
    },
  });
  assert.equal(fallbackCreate.status, 201);
  assert.equal(fallbackCreate.data.needsCoordinator, true);

  // PIN lockout after 5 wrong tries
  for (let i = 0; i < 4; i++) {
    const fail = await req("/reports/login", {
      method: "POST",
      body: { caseCode: fallbackCreate.data.caseCode, pin: "000000" },
    });
    assert.equal(fail.status, 401);
  }
  const locked = await req("/reports/login", {
    method: "POST",
    body: { caseCode: fallbackCreate.data.caseCode, pin: "000000" },
  });
  assert.equal(locked.status, 429);

  // Coordinator logs in, views queue (no description!), finds candidates, proposes referral
  const coordLogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.coord, password: TEST_PASS },
  });
  assert.equal(coordLogin.status, 200);
  const coordCookie = coordLogin.headers.get("set-cookie").split(";")[0];

  const queueRes = await req("/coordinator/queue", { headers: { Cookie: coordCookie } });
  assert.equal(queueRes.status, 200);
  assert.equal(JSON.stringify(queueRes.data).includes("SECRET DESCRIPTION"), false);

  const qItem = queueRes.data[0];
  const candRes = await req(`/coordinator/queue/${qItem.id}/candidates?service=medical`, {
    headers: { Cookie: coordCookie },
  });
  assert.equal(candRes.status, 200);
  assert.ok(candRes.data.length >= 1);

  const propRes = await req(`/coordinator/queue/${qItem.id}/referrals`, {
    method: "POST",
    headers: { Cookie: coordCookie },
    body: { organizationId: candRes.data[0].id, service: "medical" },
  });
  assert.equal(propRes.status, 201);
  assert.equal(propRes.data.status, "pending_consent");

  // Survivor consents to coordinator proposal
  const sHeaders = { Authorization: `Bearer ${fallbackCreate.data.token}` };
  const myCase = await req("/reports/me", { headers: sHeaders });
  const prop = myCase.data.referrals.find((r) => r.status === "pending_consent");
  assert.ok(prop);

  const grantRes = await req(`/reports/me/referrals/${prop.id}/consent`, {
    method: "POST",
    headers: sHeaders,
    body: { area: true, category: false, description: false, images: false, contact: false },
  });
  assert.equal(grantRes.status, 200);
  assert.equal(grantRes.data.status, "sent");

  // Clean up test report
  await req("/reports/me", { method: "DELETE", headers: sHeaders });

  // Register new org -> unverified (login blocked) -> Admin approves -> login succeeds
  const regRes = await req("/organizations/register", {
    method: "POST",
    body: {
      name: "IT Akaky Clinic",
      description: "Test",
      contactPhone: "+251 11 999 0000",
      contactEmail: TEST_EMAILS.regClinic,
      password: "orgpass123",
      services: ["medical"],
      areaIds: [akaky.id],
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.data.status, "pending");
  createdOrgIds.push(regRes.data.id);

  const pendingLogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.regClinic, password: "orgpass123" },
  });
  assert.equal(pendingLogin.status, 403);

  const adminLogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.admin, password: TEST_PASS },
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];

  const verifyRes = await req(`/admin/organizations/${regRes.data.id}/verify`, {
    method: "PATCH",
    headers: { Cookie: adminCookie },
    body: { approved: true },
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.verified, true);

  const approvedLogin = await req("/staff/login", {
    method: "POST",
    body: { email: TEST_EMAILS.regClinic, password: "orgpass123" },
  });
  assert.equal(approvedLogin.status, 200);
  assert.equal(approvedLogin.data.role, "org_staff");

  const auditRes = await req("/admin/audit-logs", { headers: { Cookie: adminCookie } });
  assert.equal(auditRes.status, 200);
  assert.ok(auditRes.data.some((l) => l.action === "ORG_APPROVED"));
});

test("3. AI Support endpoint validates input, answers in English/Amharic, and surfaces urgent emergency numbers", async () => {
  const emptyRes = await req("/ai/chat", {
    method: "POST",
    body: { message: "   ", language: "en" },
  });
  assert.equal(emptyRes.status, 400);

  const medRes = await req("/ai/chat", {
    method: "POST",
    body: { message: "How urgent is medical care after assault?", language: "en" },
  });
  assert.equal(medRes.status, 200);
  assert.equal(medRes.data.urgentDanger, false);
  assert.match(medRes.data.reply, /72/);
  assert.ok(Array.isArray(medRes.data.suggestedActions));

  const amRes = await req("/ai/chat", {
    method: "POST",
    body: { message: "ስሜ ወይም ስልኬ ለሌሎች ይጋራል?", language: "am" },
  });
  assert.equal(amRes.status, 200);
  assert.equal(amRes.data.urgentDanger, false);
  assert.match(amRes.data.reply, /ግላዊነት|ስም/);

  const urgentRes = await req("/ai/chat", {
    method: "POST",
    body: { message: "He is hitting me right now I am in danger", language: "en" },
  });
  assert.equal(urgentRes.status, 200);
  assert.equal(urgentRes.data.urgentDanger, true);
  assert.match(urgentRes.data.reply, /991/);
  assert.match(urgentRes.data.reply, /7711/);
});
