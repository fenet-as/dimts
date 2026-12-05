-- Reference lookup data only (areas & incident categories)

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
