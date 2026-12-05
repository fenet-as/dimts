-- Synthetic seed data aligned with frontend UI & SDD

-- 1. Areas (3 regions + sub-cities)
INSERT INTO areas (name, name_am)
VALUES
    ('Addis Ababa', 'አዲስ አበባ'),
    ('Oromia', 'ኦሮሚያ'),
    ('Amhara', 'አማራ')
ON CONFLICT DO NOTHING;

INSERT INTO areas (name, name_am, parent_id)
SELECT v.name, v.name_am, a.id
FROM (VALUES
    ('Bole', 'ቦሌ'),
    ('Kirkos', 'ቂርቆስ'),
    ('Yeka', 'የካ'),
    ('Akaky Kaliti', 'አቃቂ ቃሊቲ')
) AS v(name, name_am)
JOIN areas a ON a.name = 'Addis Ababa' AND a.parent_id IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO areas (name, name_am, parent_id)
SELECT v.name, v.name_am, a.id
FROM (VALUES
    ('Adama', 'አዳማ'),
    ('Bishoftu', 'ቢሾፍቱ'),
    ('Jimma', 'ጅማ')
) AS v(name, name_am)
JOIN areas a ON a.name = 'Oromia' AND a.parent_id IS NULL
ON CONFLICT DO NOTHING;

INSERT INTO areas (name, name_am, parent_id)
SELECT v.name, v.name_am, a.id
FROM (VALUES
    ('Bahir Dar', 'ባህር ዳር'),
    ('Gondar', 'ጎንደር')
) AS v(name, name_am)
JOIN areas a ON a.name = 'Amhara' AND a.parent_id IS NULL
ON CONFLICT DO NOTHING;

-- 2. Incident categories (English & Amharic)
INSERT INTO incident_categories (code, label_en, label_am)
VALUES
    ('physical', 'Physical harm', 'አካላዊ ጉዳት'),
    ('sexual', 'Sexual harm', 'ወሲባዊ ጥቃት'),
    ('emotional', 'Emotional or psychological harm', 'የስነ-ልቦና ወይም የስሜት ጉዳት'),
    ('economic', 'Economic control or deprivation', 'ኢኮኖሚያዊ ጫና ወይም ክልከላ'),
    ('harmful_practice', 'Harmful traditional practice', 'ጎጂ ልማዳዊ ድርጊት'),
    ('online', 'Online harassment or threats', 'የበይነመረብ ትንኮሳ ወይም ማስፈራሪያ'),
    ('other', 'Other', 'ሌላ'),
    ('prefer_not_to_say', 'Prefer not to say', 'መናገር አልፈልግም')
ON CONFLICT (code) DO NOTHING;

-- 3. Fictional Organizations (synthetic demo data for evaluation/testing)
INSERT INTO organizations (
    name, name_am, description, description_am,
    contact_phone, contact_email, address_hint, hours,
    verification_status, verified_at, is_available
)
SELECT v.name, v.name_am, v.description, v.description_am,
       v.contact_phone, v.contact_email, v.address_hint, v.hours,
       v.verification_status, v.verified_at, v.is_available
FROM (VALUES
    (
        'Demo Clinic A (Synthetic)',
        'ምሳሌ ክሊኒክ ሀ (ሙከራ)',
        'Confidential medical care, checkups, and emotional first aid.',
        'ሚስጥራዊ የህክምና እርዳታ፣ ምርመራ እና የስነ-ልቦና የመጀመሪያ ድጋፍ።',
        '+251 11 000 1001',
        'intake@democlinica.example',
        'Near Bole Medhanialem, Addis Ababa',
        'Mon–Sat, 08:30–17:30',
        'verified', NOW(), TRUE
    ),
    (
        'Demo Legal Aid B (Synthetic)',
        'ምሳሌ የህግ ድጋፍ ለ (ሙከራ)',
        'Free legal consultation, documentation support, and protective orders.',
        'ነፃ የህግ ምክር፣ የሰነድ ድጋፍ እና የጥበቃ ትዕዛዝ እገዛ።',
        '+251 11 000 1002',
        'legal@demolegalb.example',
        'Kirkos Sub-city, Addis Ababa',
        'Mon–Fri, 09:00–17:00',
        'verified', NOW(), TRUE
    ),
    (
        'Safe Haven Shelter C (Synthetic)',
        'ደህንነቱ የተጠበቀ መጠለያ ሐ (ሙከራ)',
        'Temporary safe housing, meals, counselling, and safety planning.',
        'ጊዜያዊ ደህንነቱ የተጠበቀ መጠለያ፣ ምግብ፣ ምክር እና የደህንነት እቅድ።',
        '+251 11 000 1003',
        'care@safehavenc.example',
        'Yeka Sub-city (exact location shared privately)',
        '24 hours / 7 days',
        'verified', NOW(), TRUE
    ),
    (
        'Kirkos Women’s Health Center (Synthetic)',
        'የቂርቆስ የሴቶች ጤና ማዕከል (ሙከራ)',
        'Emergency medical support and confidential clinical referrals.',
        'ድንገተኛ የህክምና ድጋፍ እና ሚስጥራዊ የክሊኒክ አገልግሎት።',
        '+251 11 000 1004',
        'health@kirkoscenter.example',
        'Kirkos, Addis Ababa',
        '24 hours / 7 days',
        'verified', NOW(), TRUE
    ),
    (
        'Adama Hope Clinic & Counselling (Synthetic)',
        'አዳማ ተስፋ ክሊኒክ እና ምክር (ሙከራ)',
        'Primary medical care and trauma-informed psychosocial support.',
        'መሰረታዊ የህክምና እርዳታ እና የስነ-ልቦና ድጋፍ።',
        '+251 22 000 2001',
        'support@adamahope.example',
        'Central Adama, Oromia',
        'Mon–Sat, 08:00–17:00',
        'verified', NOW(), TRUE
    ),
    (
        'Rift Valley Legal Support (Synthetic)',
        'ሪፍት ቫሊ የህግ ድጋፍ (ሙከራ)',
        'Rights guidance and legal representation for women and girls.',
        'ለሴቶች እና ልጃገረዶች የመብት ግንዛቤ እና የህግ ውክልና።',
        '+251 22 000 2002',
        'aid@riftvalleylegal.example',
        'Adama & Bishoftu, Oromia',
        'Mon–Fri, 08:30–16:30',
        'verified', NOW(), TRUE
    ),
    (
        'Bishoftu Safe House (Synthetic)',
        'ቢሾፍቱ ደህንነቱ የተጠበቀ ቤት (ሙከራ)',
        'Short-term safe accommodation and family mediation support.',
        'ለአጭር ጊዜ የሚቆይ ደህንነቱ የተጠበቀ ማረፊያ እና ድጋፍ።',
        '+251 11 000 2003',
        'stay@bishoftusafe.example',
        'Bishoftu, Oromia',
        '24 hours',
        'verified', NOW(), TRUE
    ),
    (
        'Tana Women’s Support Center (Synthetic)',
        'ጣና የሴቶች ድጋፍ ማዕከል (ሙከራ)',
        'Integrated medical, legal, and counselling services in Bahir Dar.',
        'በባህር ዳር የተቀናጀ የህክምና፣ የህግ እና የምክር አገልግሎት።',
        '+251 58 000 3001',
        'care@tanacenter.example',
        'Bahir Dar, Amhara',
        'Mon–Sat, 08:30–17:30',
        'verified', NOW(), TRUE
    ),
    (
        'Gondar Shelter & Protection (Synthetic)',
        'ጎንደር መጠለያ እና ጥበቃ (ሙከራ)',
        'Safe stay, protection planning, and legal referrals.',
        'ደህንነቱ የተጠበቀ ማረፊያ፣ የጥበቃ እቅድ እና የህግ ትስስር።',
        '+251 58 000 3002',
        'help@gondarshelter.example',
        'Gondar, Amhara',
        '24 hours',
        'verified', NOW(), TRUE
    ),
    (
        'Jimma Community Care Network (Synthetic)',
        'ጅማ የማህበረሰብ ድጋፍ መረብ (ሙከራ)',
        'Community-based counselling and legal clinic awaiting admin verification.',
        'በማህበረሰብ ደረጃ የምክር እና የህግ አገልግሎት (ማረጋገጫ የሚጠብቅ)።',
        '+251 47 000 4001',
        'hello@jimmacare.example',
        'Jimma, Oromia',
        'Mon–Fri, 09:00–17:00',
        'pending', NULL, TRUE
    )
) AS v(
    name, name_am, description, description_am,
    contact_phone, contact_email, address_hint, hours,
    verification_status, verified_at, is_available
)
WHERE NOT EXISTS (SELECT 1 FROM organizations o WHERE o.name = v.name);

-- 4. Organization Services
INSERT INTO organization_services (organization_id, service_type)
SELECT o.id, v.service_type
FROM organizations o
JOIN (VALUES
    ('Demo Clinic A (Synthetic)', 'medical'),
    ('Demo Clinic A (Synthetic)', 'psychological'),
    ('Demo Legal Aid B (Synthetic)', 'legal'),
    ('Demo Legal Aid B (Synthetic)', 'protection'),
    ('Safe Haven Shelter C (Synthetic)', 'shelter'),
    ('Safe Haven Shelter C (Synthetic)', 'psychological'),
    ('Safe Haven Shelter C (Synthetic)', 'protection'),
    ('Kirkos Women’s Health Center (Synthetic)', 'medical'),
    ('Adama Hope Clinic & Counselling (Synthetic)', 'medical'),
    ('Adama Hope Clinic & Counselling (Synthetic)', 'psychological'),
    ('Rift Valley Legal Support (Synthetic)', 'legal'),
    ('Rift Valley Legal Support (Synthetic)', 'protection'),
    ('Bishoftu Safe House (Synthetic)', 'shelter'),
    ('Bishoftu Safe House (Synthetic)', 'protection'),
    ('Tana Women’s Support Center (Synthetic)', 'medical'),
    ('Tana Women’s Support Center (Synthetic)', 'legal'),
    ('Tana Women’s Support Center (Synthetic)', 'psychological'),
    ('Gondar Shelter & Protection (Synthetic)', 'shelter'),
    ('Gondar Shelter & Protection (Synthetic)', 'protection'),
    ('Gondar Shelter & Protection (Synthetic)', 'legal'),
    ('Jimma Community Care Network (Synthetic)', 'psychological'),
    ('Jimma Community Care Network (Synthetic)', 'legal')
) AS v(org_name, service_type)
ON o.name = v.org_name
ON CONFLICT DO NOTHING;

-- 5. Organization Areas (Akaky Kaliti & Gondar intentionally lack medical coverage to test fallback)
INSERT INTO organization_areas (organization_id, area_id)
SELECT o.id, a.id
FROM (VALUES
    ('Demo Clinic A (Synthetic)', 'Bole'),
    ('Demo Clinic A (Synthetic)', 'Kirkos'),
    ('Demo Legal Aid B (Synthetic)', 'Bole'),
    ('Demo Legal Aid B (Synthetic)', 'Kirkos'),
    ('Demo Legal Aid B (Synthetic)', 'Akaky Kaliti'),
    ('Safe Haven Shelter C (Synthetic)', 'Bole'),
    ('Safe Haven Shelter C (Synthetic)', 'Yeka'),
    ('Kirkos Women’s Health Center (Synthetic)', 'Kirkos'),
    ('Kirkos Women’s Health Center (Synthetic)', 'Yeka'),
    ('Adama Hope Clinic & Counselling (Synthetic)', 'Adama'),
    ('Rift Valley Legal Support (Synthetic)', 'Adama'),
    ('Rift Valley Legal Support (Synthetic)', 'Bishoftu'),
    ('Bishoftu Safe House (Synthetic)', 'Bishoftu'),
    ('Tana Women’s Support Center (Synthetic)', 'Bahir Dar'),
    ('Gondar Shelter & Protection (Synthetic)', 'Gondar'),
    ('Jimma Community Care Network (Synthetic)', 'Jimma')
) AS v(org_name, area_name)
JOIN organizations o ON o.name = v.org_name
JOIN areas a ON a.name = v.area_name
ON CONFLICT DO NOTHING;
