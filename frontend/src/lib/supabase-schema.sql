-- ============================================================
-- TSSIA Event Management Platform – Supabase Schema (Full)
-- Run once in your Supabase SQL Editor.
-- Safe to re-run: uses IF NOT EXISTS / ON CONFLICT DO NOTHING.
-- ============================================================

-- ============================================================
-- 1. ADMIN ACCOUNTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.admin_accounts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email      TEXT        UNIQUE NOT NULL,
  password   TEXT        NOT NULL,
  name       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 2. EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.events (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title               TEXT        NOT NULL,
  date                DATE        NOT NULL,
  start_time          TEXT,
  end_date            DATE,
  end_time            TEXT,
  address             TEXT        NOT NULL DEFAULT '',
  description         TEXT        NOT NULL DEFAULT '',
  participant_count   INT         NOT NULL DEFAULT 0,
  image_url           TEXT,
  event_for           TEXT        NOT NULL DEFAULT 'all',
  custom_fields       JSONB       NOT NULL DEFAULT '[]',
  landing_page_config JSONB       NOT NULL DEFAULT '{}',
  ticket_config       JSONB       NOT NULL DEFAULT '{}',
  success_page_config JSONB       NOT NULL DEFAULT '{}',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 3. PARTICIPANTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.participants (
  id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id                UUID        REFERENCES public.events(id) ON DELETE CASCADE,
  event_name              TEXT        NOT NULL DEFAULT '',
  name                    TEXT        NOT NULL,
  email                   TEXT        NOT NULL,
  phone                   TEXT,
  role                    TEXT        NOT NULL DEFAULT 'participant',
  status                  TEXT        NOT NULL DEFAULT 'registered',
  approval_status         TEXT        NOT NULL DEFAULT 'pending',
  qr_code                 TEXT        UNIQUE,
  designation             TEXT,
  organization            TEXT,
  gst_number              TEXT,
  tssia_membership_number TEXT,
  custom_data             JSONB,
  registered_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified_at             TIMESTAMPTZ
);

-- ── Clean up any existing duplicate emails (keep oldest row) ────────────
DELETE FROM public.participants
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY event_id, lower(email)
             ORDER BY registered_at ASC
           ) AS rn
    FROM public.participants
  ) ranked
  WHERE rn > 1
);

-- Unique per event: one email per event (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS participants_event_email_unique
  ON public.participants (event_id, lower(email));

-- ── Clean up any existing duplicate phones ───────────────────────────────
DELETE FROM public.participants
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY event_id, phone
             ORDER BY registered_at ASC
           ) AS rn
    FROM public.participants
    WHERE phone IS NOT NULL AND phone <> ''
  ) ranked
  WHERE rn > 1
);

-- Unique per event: one phone per event (ignores NULL / empty)
CREATE UNIQUE INDEX IF NOT EXISTS participants_event_phone_unique
  ON public.participants (event_id, phone)
  WHERE phone IS NOT NULL AND phone <> '';

-- ============================================================
-- 4. VERIFIER ACCOUNTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.verifier_accounts (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email             TEXT        UNIQUE NOT NULL,
  password          TEXT        NOT NULL,
  name              TEXT        NOT NULL,
  assigned_event_id UUID,
  assigned_event_ids JSONB      NOT NULL DEFAULT '[]',
  schedules         JSONB       NOT NULL DEFAULT '[]',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 5. SCAN LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.scan_logs (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id         UUID        REFERENCES public.events(id) ON DELETE CASCADE,
  verifier_id      TEXT,
  verifier_email   TEXT,
  participant_id   UUID,
  participant_name TEXT,
  timestamp        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 6. TICKET TEMPLATES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ticket_templates (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT        NOT NULL,
  design     JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 7. VOID PASSES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.void_pass (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID        NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  reason         TEXT,
  voided_by      TEXT,
  voided_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- DISABLE ROW LEVEL SECURITY (development only)
-- ============================================================
ALTER TABLE public.admin_accounts    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.events            DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants      DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifier_accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_logs         DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_templates  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.void_pass         DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default admin
INSERT INTO public.admin_accounts (id, email, password, name)
VALUES (
  'aaaaaaaa-0000-0000-0000-000000000001',
  'admin@tssia.com',
  'admin123',
  'Admin User'
)
ON CONFLICT (email) DO NOTHING;

-- Default verifier
INSERT INTO public.verifier_accounts
  (id, email, password, name, assigned_event_id, assigned_event_ids, schedules)
VALUES (
  'bbbbbbbb-0000-0000-0000-000000000001',
  'verifier@tssia.com',
  'verify123',
  'Verifier User',
  'a1b2c3d4-0001-0001-0001-000000000001',
  '["a1b2c3d4-0001-0001-0001-000000000001","a1b2c3d4-0002-0002-0002-000000000002"]',
  '[{"eventId":"a1b2c3d4-0001-0001-0001-000000000001","startDateTime":"2026-04-15T08:00:00","endDateTime":"2026-04-15T20:00:00"},{"eventId":"a1b2c3d4-0002-0002-0002-000000000002","startDateTime":"2026-05-22T09:00:00","endDateTime":"2026-05-22T18:00:00"}]'
)
ON CONFLICT (email) DO NOTHING;

-- Seed events
INSERT INTO public.events
  (id, title, date, start_time, end_date, end_time, address, description,
   participant_count, event_for, image_url,
   custom_fields, landing_page_config, ticket_config, success_page_config)
VALUES
  (
    'a1b2c3d4-0001-0001-0001-000000000001',
    'TSSIA Tech Conference 2026',
    '2026-04-15', '09:00', '2026-04-15', '18:00',
    'TSSIA House, Plot No. P-26, MIDC, Wagle Industrial Estate, Thane',
    'Join industry leaders for cutting-edge tech talks and networking.',
    0, 'all',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop',
    '[{"id":"name","label":"Name","type":"text","required":true,"enabled":true,"order":1},{"id":"email","label":"Email Address","type":"email","required":true,"enabled":true,"order":2},{"id":"phone","label":"Mobile Number","type":"tel","required":true,"enabled":true,"order":3},{"id":"designation","label":"Designation","type":"text","required":true,"enabled":true,"order":4},{"id":"organization","label":"Organization/Company","type":"text","required":true,"enabled":true,"order":5},{"id":"gstNumber","label":"Organization GST Number","type":"text","required":false,"enabled":true,"order":6},{"id":"tssiaMembershipNumber","label":"TSSIA Membership Number","type":"text","required":false,"enabled":true,"order":7}]',
    '{"themeColor":"blue","showImage":true,"showCountdown":true,"showVenue":true,"showSchedule":true,"showMemberBlock":true,"customSections":[],"sponsors":[],"heroTitle":"TSSIA Tech Conference 2026","heroSubtitle":"Empowering MSMEs through Technology"}',
    '{"enabled":true,"prefix":"TSSIA","template":"standard","showQR":true,"showLogo":true}',
    '{"eventBrief":"Thank you for registering!","adminQuote":"The future of technology is in the hands of MSMEs.","customNotes":[{"id":"note-1","icon":"AlertTriangle","title":"Important Notice","content":"Please carry a valid photo ID for entry verification.","type":"warning"},{"id":"note-2","icon":"Clock","title":"Event Timing","content":"Registration desk opens at 8:30 AM. Please arrive early.","type":"info"}]}'
  ),
  (
    'a1b2c3d4-0002-0002-0002-000000000002',
    'MSME Business Summit',
    '2026-05-22', '10:00', '2026-05-22', '17:00',
    'TSSIA House, Plot No. P-26, MIDC, Wagle Industrial Estate, Thane',
    'Connect with founders, investors, and innovators shaping the future of MSMEs.',
    0, 'all',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?q=80&w=1932&auto=format&fit=crop',
    '[{"id":"name","label":"Name","type":"text","required":true,"enabled":true,"order":1},{"id":"email","label":"Email Address","type":"email","required":true,"enabled":true,"order":2},{"id":"phone","label":"Mobile Number","type":"tel","required":true,"enabled":true,"order":3},{"id":"designation","label":"Designation","type":"text","required":true,"enabled":true,"order":4},{"id":"organization","label":"Organization/Company","type":"text","required":true,"enabled":true,"order":5},{"id":"gstNumber","label":"Organization GST Number","type":"text","required":false,"enabled":true,"order":6},{"id":"tssiaMembershipNumber","label":"TSSIA Membership Number","type":"text","required":false,"enabled":true,"order":7}]',
    '{"themeColor":"blue","showImage":true,"showCountdown":true,"showVenue":true,"showSchedule":true,"showMemberBlock":true,"customSections":[],"sponsors":[],"heroTitle":"MSME Business Summit","heroSubtitle":"Growth Strategies for 2026"}',
    '{"enabled":true,"prefix":"TSSIA","template":"standard","showQR":true,"showLogo":true}',
    '{"eventBrief":"","adminQuote":"","customNotes":[]}'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed participants
INSERT INTO public.participants
  (event_id, event_name, name, email, phone, role, status, approval_status, qr_code, designation, organization)
VALUES
  ('a1b2c3d4-0001-0001-0001-000000000001', 'TSSIA Tech Conference 2026', 'John Doe',   'john@example.com',  '+919876543210', 'participant', 'registered', 'approved', 'TSSIA-TC2026-JOHN01', 'Software Engineer', 'TechCorp Pvt Ltd'),
  ('a1b2c3d4-0001-0001-0001-000000000001', 'TSSIA Tech Conference 2026', 'Jane Smith', 'jane@example.com',  '+919876543211', 'participant', 'verified',   'approved', 'TSSIA-TC2026-JANE01', 'Product Manager',   'Innovate LLC'),
  ('a1b2c3d4-0001-0001-0001-000000000001', 'TSSIA Tech Conference 2026', 'Ravi Kumar', 'ravi@example.com',  '+919876543212', 'participant', 'registered', 'pending',  'TSSIA-TC2026-RAVI01', 'CEO',               'MSMEWorks India'),
  ('a1b2c3d4-0002-0002-0002-000000000002', 'MSME Business Summit',       'Priya Mehta','priya@example.com', '+919876543213', 'participant', 'registered', 'approved', 'TSSIA-BS2026-PRIM01', 'Director',          'GrowthAxis Solutions')
ON CONFLICT (qr_code) DO NOTHING;

-- Update participant counts
UPDATE public.events SET participant_count = 3 WHERE id = 'a1b2c3d4-0001-0001-0001-000000000001';
UPDATE public.events SET participant_count = 1 WHERE id = 'a1b2c3d4-0002-0002-0002-000000000002';
