const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../src/app");
const pool = require("../src/config/db");

let server;
let baseUrl;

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

test.before(async () => {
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
  await pool.end();
});

test("End-to-end survivor intake, consent, deferred contact, org, coordinator, and admin flows", async () => {
  // 1. Health & Meta
  const health = await req("/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const meta = await req("/meta");
  assert.equal(meta.status, 200);
  assert.ok(meta.data.areas.length >= 10);
  assert.ok(meta.data.categories.length === 8);
  assert.ok(meta.data.categories.every((c) => c.label_en && c.label_am));

  const bole = meta.data.areas.find((a) => a.name === "Bole");
  const akaky = meta.data.areas.find((a) => a.name === "Akaky Kaliti");
  assert.ok(bole && akaky);

  // 2. Survivor creates report (skipped category, written case, 1 EXIF-stripped image, custom PIN)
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
  assert.ok(createRes.data.token);
  assert.equal(createRes.data.needsCoordinator, false);

  const medMatch = createRes.data.matches.find((m) => m.service === "medical");
  const legalMatch = createRes.data.matches.find((m) => m.service === "legal");
  assert.ok(medMatch.organizations.length >= 1);
  assert.ok(legalMatch.organizations.length >= 1);

  const orgAId = medMatch.organizations[0].id;
  const orgBId = legalMatch.organizations[0].id;
  const survivorHeaders = { Authorization: `Bearer ${createRes.data.token}` };

  // 3. Survivor grants consent: shares description + images with Org A, only area with Org B, contact OFF for both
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

  // 4. Org A logs in & reads consented referral detail (cannot see unconsented contact; sees description & images)
  const orgLogin = await req("/staff/login", {
    method: "POST",
    body: { email: "org1@demo.example", password: "demo" },
  });
  assert.equal(orgLogin.status, 200);
  const orgCookie = orgLogin.headers.get("set-cookie").split(";")[0];

  const orgRefs = await req("/org/referrals", { headers: { Cookie: orgCookie } });
  assert.equal(orgRefs.status, 200);
  const latestRef = orgRefs.data[0];

  const orgDetail = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgCookie } });
  assert.equal(orgDetail.status, 200);
  assert.equal(orgDetail.data.description, "Need confidential clinic support.");
  assert.equal(orgDetail.data.images.length, 1);
  assert.equal(orgDetail.data.category, null);
  assert.equal(orgDetail.data.contactValue, null);

  // Org A accepts referral
  const acceptRes = await req(`/org/referrals/${latestRef.id}`, {
    method: "PATCH",
    headers: { Cookie: orgCookie },
    body: { action: "accept", note: "Ready to assist." },
  });
  assert.equal(acceptRes.status, 200);
  assert.equal(acceptRes.data.status, "accepted");

  // 5. Survivor logs back in with caseCode + PIN, sees accepted status, shares contact afterward
  const sLogin = await req("/reports/login", {
    method: "POST",
    body: { caseCode: createRes.data.caseCode, pin: "654321" },
  });
  assert.equal(sLogin.status, 200);
  const sHeaders2 = { Authorization: `Bearer ${sLogin.data.token}` };

  const myCase = await req("/reports/me", { headers: sHeaders2 });
  assert.equal(myCase.status, 200);
  const medRef = myCase.data.referrals.find((r) => r.service === "medical");
  assert.equal(medRef.status, "accepted");
  assert.equal(medRef.hasSharedContact, false);

  const shareContact = await req(`/reports/me/referrals/${medRef.id}/contact`, {
    method: "PATCH",
    headers: sHeaders2,
    body: { contactMethod: "phone", contactValue: "+251 911 000 999" },
  });
  assert.equal(shareContact.status, 200);

  // Org A now sees decrypted contact
  const orgDetailAfter = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgCookie } });
  assert.equal(orgDetailAfter.data.contactMethod, "phone");
  assert.equal(orgDetailAfter.data.contactValue, "+251 911 000 999");

  // 6. Survivor withdraws consent -> Org A can no longer access referral (404)
  const withdrawRes = await req(`/reports/me/referrals/${medRef.id}/consent`, {
    method: "DELETE",
    headers: sHeaders2,
  });
  assert.equal(withdrawRes.status, 200);

  const orgAfterWithdraw = await req(`/org/referrals/${latestRef.id}`, { headers: { Cookie: orgCookie } });
  assert.equal(orgAfterWithdraw.status, 404);

  // 7. Survivor deletes her case
  const delRes = await req("/reports/me", { method: "DELETE", headers: sHeaders2 });
  assert.equal(delRes.status, 200);

  // 8. Fallback case in Akaky Kaliti lands in Coordinator queue without leaking description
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

  const coordLogin = await req("/staff/login", {
    method: "POST",
    body: { email: "coordinator@demo.example", password: "demo" },
  });
  const coordCookie = coordLogin.headers.get("set-cookie").split(";")[0];

  const queueRes = await req("/coordinator/queue", { headers: { Cookie: coordCookie } });
  assert.equal(queueRes.status, 200);
  assert.ok(queueRes.data.length >= 1);
  assert.equal(JSON.stringify(queueRes.data).includes("SECRET DESCRIPTION"), false);

  // Clean up the fallback report
  await req("/reports/me", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${fallbackCreate.data.token}` },
  });

  // 9. Admin audit log check
  const adminLogin = await req("/staff/login", {
    method: "POST",
    body: { email: "admin@demo.example", password: "demo" },
  });
  const adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];

  const auditRes = await req("/admin/audit-logs", { headers: { Cookie: adminCookie } });
  assert.equal(auditRes.status, 200);
  assert.ok(auditRes.data.some((l) => l.action === "REFERRAL_DETAIL_READ"));
  assert.ok(auditRes.data.some((l) => l.action === "QUEUE_LIST_READ"));
});
