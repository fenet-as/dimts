CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Areas (Regions & sub-cities)
CREATE TABLE areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    name_am VARCHAR(120),
    parent_id UUID REFERENCES areas(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (name, parent_id)
);

-- 2. Incident categories
CREATE TABLE incident_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(60) UNIQUE NOT NULL,
    label_en VARCHAR(120) NOT NULL,
    label_am VARCHAR(120),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(180) NOT NULL,
    name_am VARCHAR(180),
    description TEXT,
    description_am TEXT,
    contact_phone VARCHAR(60),
    contact_email VARCHAR(120),
    address_hint VARCHAR(200),
    hours VARCHAR(120),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_at TIMESTAMPTZ,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Organization services
CREATE TABLE organization_services (
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    service_type VARCHAR(30) NOT NULL
        CHECK (service_type IN ('medical', 'legal', 'psychological', 'shelter', 'protection')),
    PRIMARY KEY (organization_id, service_type)
);

-- 5. Organization areas
CREATE TABLE organization_areas (
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    area_id UUID NOT NULL REFERENCES areas(id) ON DELETE RESTRICT,
    PRIMARY KEY (organization_id, area_id)
);

-- 6. Staff users
CREATE TABLE staff_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE RESTRICT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL
        CHECK (role IN ('org_staff', 'coordinator', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (role = 'org_staff' AND organization_id IS NOT NULL)
        OR
        (role IN ('coordinator', 'admin') AND organization_id IS NULL)
    )
);

-- 7. Reports (anonymous survivor submissions; category_id nullable for Skip)
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_code VARCHAR(30) UNIQUE NOT NULL,
    pin_hash TEXT NOT NULL,
    category_id UUID REFERENCES incident_categories(id) ON DELETE RESTRICT,
    area_id UUID NOT NULL REFERENCES areas(id) ON DELETE RESTRICT,
    description TEXT CHECK (description IS NULL OR LENGTH(description) <= 2000),
    language VARCHAR(5) NOT NULL DEFAULT 'am' CHECK (language IN ('am', 'en')),
    status VARCHAR(30) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'matched', 'in_coordinator_queue', 'closed')),
    failed_pin_attempts INTEGER NOT NULL DEFAULT 0 CHECK (failed_pin_attempts >= 0),
    locked_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Report support needs
CREATE TABLE report_support_needs (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    service_type VARCHAR(30) NOT NULL
        CHECK (service_type IN ('medical', 'legal', 'psychological', 'shelter', 'protection', 'unsure')),
    PRIMARY KEY (report_id, service_type)
);

-- 9. Report images (metadata stripped on client prior to upload)
CREATE TABLE report_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    data_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Referrals (one report can have many per-org referrals)
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    service_type VARCHAR(30) NOT NULL
        CHECK (service_type IN ('medical', 'legal', 'psychological', 'shelter', 'protection')),
    status VARCHAR(30) NOT NULL DEFAULT 'pending_consent'
        CHECK (status IN (
            'pending_consent',
            'sent',
            'accepted',
            'rejected',
            'clarification_requested',
            'in_progress',
            'resolved',
            'withdrawn'
        )),
    created_by_coordinator UUID REFERENCES staff_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (report_id, organization_id, service_type)
);

-- 11. Consents (strictly scoped per referral)
CREATE TABLE consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referral_id UUID UNIQUE NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
    share_category BOOLEAN NOT NULL DEFAULT FALSE,
    share_description BOOLEAN NOT NULL DEFAULT FALSE,
    share_images BOOLEAN NOT NULL DEFAULT FALSE,
    share_area BOOLEAN NOT NULL DEFAULT TRUE,
    share_contact BOOLEAN NOT NULL DEFAULT FALSE,
    contact_method VARCHAR(30),
    contact_value_enc BYTEA,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawn_at TIMESTAMPTZ
);

-- 12. Referral events
CREATE TABLE referral_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
    actor_type VARCHAR(30) NOT NULL,
    actor_id UUID REFERENCES staff_users(id) ON DELETE SET NULL,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Coordinator queue
CREATE TABLE coordinator_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL UNIQUE REFERENCES reports(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    assigned_to UUID REFERENCES staff_users(id) ON DELETE SET NULL,
    state VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (state IN ('open', 'assigned', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- 14. Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES staff_users(id) ON DELETE SET NULL,
    actor_role VARCHAR(30),
    actor_label VARCHAR(120),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    target_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_org_services ON organization_services(service_type);
CREATE INDEX idx_org_areas ON organization_areas(area_id);
CREATE INDEX idx_referrals_org ON referrals(organization_id, status);
CREATE INDEX idx_referrals_report ON referrals(report_id);
CREATE INDEX idx_reports_case_code ON reports(case_code);
CREATE INDEX idx_queue_state ON coordinator_queue(state);
