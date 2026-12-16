-- =============================================================================
-- NEXUSTEKFUSION PRIVATE LIMITED & KRASHIVANTRI
-- COMPLETE PRODUCTION SUPABASE POSTGRESQL MIGRATION (11 SECTIONS)
-- =============================================================================
-- Verified against existing database schema:
--   - public.customers.id            : BIGINT (GENERATED AS IDENTITY PRIMARY KEY)
--   - public.customers.customer_id   : TEXT (e.g. 'NTF-CUST-000001')
--   - public.customers.auth_user_id  : UUID -> auth.users(id)
--   - public.orders                  : KRASHIVANTRI Android Orders (TEXT PK) - PRESERVED
--   - public.store_orders            : Website Hardware & Store Orders
--   - public.customer_addresses      : BIGINT PK, customer_id BIGINT -> public.customers(id)
--   - web_platform.*                 : Primary server Drizzle PostgreSQL tables
--
-- Safety Guarantees:
--   1. Never drops, truncates, or overwrites existing tables or customer rows.
--   2. Preserves public.orders (KRASHIVANTRI Android) completely intact.
--   3. Uses BIGINT (`customer_db_id` / `customer_id` on `customer_addresses` & `payments`)
--      matching `public.customers(id)` for strict relational FKs (`ON DELETE RESTRICT`),
--      while preserving `customer_id TEXT` ('NTF-CUST-000001') where app sync writes codes.
--   4. Guards `public.payments` conversion with a 0-row check before altering types.
--   5. Idempotent: safe to run multiple times in Supabase SQL Editor.
-- =============================================================================


-- =============================================================================
-- SQL 1: EXISTING DATABASE INSPECTION QUERIES (READ-ONLY)
-- Run Section SQL 1 alone first if you wish to inspect current state.
-- =============================================================================
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema IN ('public', 'web_platform')
  AND table_type = 'BASE TABLE'
ORDER BY table_schema, table_name;

SELECT c.table_schema, c.table_name, c.column_name, c.data_type, c.udt_name, c.is_nullable
FROM information_schema.columns c
JOIN information_schema.tables t
  ON t.table_schema = c.table_schema
 AND t.table_name = c.table_name
 AND t.table_type = 'BASE TABLE'
WHERE c.table_schema IN ('public', 'web_platform')
  AND c.column_name IN ('id', 'customer_id', 'customer_db_id', 'user_id', 'user_uid', 'auth_user_id')
ORDER BY c.table_schema, c.table_name, c.column_name;

SELECT conrelid::regclass AS table_name, conname AS constraint_name, pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE contype = 'f'
  AND confrelid = 'public.customers'::regclass
ORDER BY table_name::text, conname;


-- =============================================================================
-- SQL 2: CREATE MISSING TABLES AND COLUMNS (RUN ONCE / IDEMPOTENT)
-- =============================================================================
BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE SCHEMA IF NOT EXISTS web_platform;

-- 2.1 Core helper: admin identity checker (supports auth.jwt() + service_role)
CREATE OR REPLACE FUNCTION public.is_ntf_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    auth.role() = 'service_role'
    OR (auth.jwt() ->> 'email') IN ('info.nexustekfusion@gmail.com', 'info@nexustekfusion.in')
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN (
      'super_admin', 'admin', 'sales_manager', 'accounts_manager',
      'product_manager', 'project_manager', 'support_manager', 'engineer',
      'website_manager', 'printing_operator', 'inventory_manager', 'support_staff'
    ),
    false
  );
$$;

-- 2.2 Upgrade existing public.customers in place (BIGINT PK preserved)
ALTER TABLE IF EXISTS public.customers
  ADD COLUMN IF NOT EXISTS notification_preferences jsonb NOT NULL DEFAULT '{"emailUpdates":true,"orderAlerts":true,"quotationAlerts":true,"promotionalEmails":false,"whatsappAlerts":true}'::jsonb,
  ADD COLUMN IF NOT EXISTS password_configured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS profile_update_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS archived_at timestamptz,
  ADD COLUMN IF NOT EXISTS archived_reason text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS archived_by text NOT NULL DEFAULT '';

-- 2.3 Upgrade existing public.customer_addresses in place (BIGINT customer_id -> public.customers(id))
ALTER TABLE IF EXISTS public.customer_addresses
  ADD COLUMN IF NOT EXISTS source_address_id integer,
  ADD COLUMN IF NOT EXISTS user_uid text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS auth_user_id uuid,
  ADD COLUMN IF NOT EXISTS customer_code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS label text NOT NULL DEFAULT 'Primary',
  ADD COLUMN IF NOT EXISTS mobile text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS house_flat text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS street_area text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS landmark text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS district text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pin_code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_deleted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS archived_at timestamptz,
  ADD COLUMN IF NOT EXISTS archived_reason text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS archived_by text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE IF EXISTS public.customer_addresses
  ALTER COLUMN customer_id DROP NOT NULL;

-- 2.4 Customer Auth Profiles (1:1 with auth.users, linked to public.customers.id BIGINT)
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_db_id bigint,
  customer_id text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  company_or_college text NOT NULL DEFAULT '',
  full_address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  pin_code text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer',
  account_status text NOT NULL DEFAULT 'Active',
  email_verified boolean NOT NULL DEFAULT false,
  phone_verified boolean NOT NULL DEFAULT false,
  email_confirmed_at timestamptz,
  phone_confirmed_at timestamptz,
  notification_preferences jsonb NOT NULL DEFAULT '{"emailUpdates":true,"orderAlerts":true,"quotationAlerts":true,"promotionalEmails":false,"whatsappAlerts":true}'::jsonb,
  password_configured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS public.customer_profiles
  ADD COLUMN IF NOT EXISTS customer_db_id bigint,
  ADD COLUMN IF NOT EXISTS customer_id text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS full_address text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pin_code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS notification_preferences jsonb NOT NULL DEFAULT '{"emailUpdates":true,"orderAlerts":true,"quotationAlerts":true,"promotionalEmails":false,"whatsappAlerts":true}'::jsonb,
  ADD COLUMN IF NOT EXISTS password_configured boolean NOT NULL DEFAULT false;

-- 2.5 Services Catalog (web_platform + public)
CREATE TABLE IF NOT EXISTS web_platform.services (
  id serial PRIMARY KEY,
  service_code text NOT NULL UNIQUE,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  base_price_inr integer NOT NULL DEFAULT 0,
  gst_percent integer NOT NULL DEFAULT 18,
  options jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_code text NOT NULL UNIQUE,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  base_price_inr integer NOT NULL DEFAULT 0,
  gst_percent integer NOT NULL DEFAULT 18,
  options jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.6 Permanent Service Records (web_platform + public)
CREATE TABLE IF NOT EXISTS web_platform.service_records (
  id serial PRIMARY KEY,
  service_record_number text NOT NULL UNIQUE,
  service_id integer REFERENCES web_platform.services(id) ON DELETE SET NULL,
  user_id integer REFERENCES web_platform.users(id) ON DELETE SET NULL,
  customer_id text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  service_name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  specifications text NOT NULL DEFAULT '',
  selected_options jsonb NOT NULL DEFAULT '{}'::jsonb,
  uploaded_files jsonb NOT NULL DEFAULT '[]'::jsonb,
  quantity integer NOT NULL DEFAULT 1,
  unit_price_inr integer NOT NULL DEFAULT 0,
  tax_inr integer NOT NULL DEFAULT 0,
  total_amount_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pending',
  admin_remarks text NOT NULL DEFAULT '',
  assigned_team text NOT NULL DEFAULT '',
  source_entity_type text NOT NULL DEFAULT 'custom_service',
  source_entity_id text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  rejection_reason text NOT NULL DEFAULT '',
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.service_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_record_number text NOT NULL UNIQUE,
  service_id uuid,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  service_code text NOT NULL DEFAULT '',
  service_name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  specifications text NOT NULL DEFAULT '',
  selected_options jsonb NOT NULL DEFAULT '{}'::jsonb,
  uploaded_files jsonb NOT NULL DEFAULT '[]'::jsonb,
  quantity integer NOT NULL DEFAULT 1,
  unit_price_inr integer NOT NULL DEFAULT 0,
  tax_inr integer NOT NULL DEFAULT 0,
  total_amount_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pending',
  admin_remarks text NOT NULL DEFAULT '',
  assigned_team text NOT NULL DEFAULT '',
  source_entity_type text NOT NULL DEFAULT 'custom_service',
  source_entity_id text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  rejection_reason text NOT NULL DEFAULT '',
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.7 E-Commerce Categories & Products (Supabase REST mirror for Hardware Store)
CREATE TABLE IF NOT EXISTS public.ecommerce_categories (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  store_scope text NOT NULL DEFAULT 'general',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ecommerce_products (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  category_slug text,
  sku text UNIQUE NOT NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  brand text NOT NULL DEFAULT 'NexusTekFusion',
  product_type text NOT NULL DEFAULT 'simple',
  model_number text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  technical_specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  applications text NOT NULL DEFAULT '',
  price_inr integer NOT NULL DEFAULT 0,
  discount_price_inr integer,
  gst_percent integer NOT NULL DEFAULT 18,
  stock_qty integer NOT NULL DEFAULT 0,
  low_stock_threshold integer NOT NULL DEFAULT 5,
  warranty_info text NOT NULL DEFAULT '',
  delivery_info text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  gallery_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  available_colors jsonb NOT NULL DEFAULT '[]'::jsonb,
  available_variants jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  is_deleted boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.8 Persistent Carts, Cart Items & Server-Side Guest Carts
CREATE TABLE IF NOT EXISTS web_platform.guest_carts (
  id serial PRIMARY KEY,
  guest_token_hash text NOT NULL UNIQUE,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  coupon_code text NOT NULL DEFAULT '',
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.guest_carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_token_hash text NOT NULL UNIQUE,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  coupon_code text NOT NULL DEFAULT '',
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text UNIQUE NOT NULL,
  customer_id text NOT NULL DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  coupon_code text NOT NULL DEFAULT '',
  subtotal_inr integer NOT NULL DEFAULT 0,
  gst_inr integer NOT NULL DEFAULT 0,
  discount_inr integer NOT NULL DEFAULT 0,
  shipping_inr integer NOT NULL DEFAULT 0,
  grand_total_inr integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  product_id integer NOT NULL DEFAULT 0,
  service_id uuid,
  product_sku text NOT NULL DEFAULT '',
  product_name text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  selected_options jsonb NOT NULL DEFAULT '{}'::jsonb,
  variant text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  qty integer NOT NULL DEFAULT 1,
  unit_price_inr integer NOT NULL DEFAULT 0,
  gst_percent integer NOT NULL DEFAULT 18,
  line_total_inr integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.9 Website Store Orders, Order Items, Order Tracking & 3D Printing Orders
CREATE TABLE IF NOT EXISTS public.store_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  billing_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal_inr integer NOT NULL DEFAULT 0,
  discount_inr integer NOT NULL DEFAULT 0,
  shipping_inr integer NOT NULL DEFAULT 0,
  gst_inr integer NOT NULL DEFAULT 0,
  total_inr integer NOT NULL DEFAULT 0,
  coupon_code text NOT NULL DEFAULT '',
  payment_method text NOT NULL DEFAULT 'razorpay',
  payment_status text NOT NULL DEFAULT 'pending',
  refund_status text NOT NULL DEFAULT 'none',
  order_status text NOT NULL DEFAULT 'Order Placed',
  razorpay_order_id text NOT NULL DEFAULT '',
  razorpay_payment_id text NOT NULL DEFAULT '',
  invoice_number text NOT NULL DEFAULT '',
  tracking_courier text NOT NULL DEFAULT '',
  tracking_id text NOT NULL DEFAULT '',
  tracking_url text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid,
  order_number text NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  product_id integer NOT NULL DEFAULT 0,
  service_id uuid,
  product_sku text NOT NULL DEFAULT '',
  hsn_code text NOT NULL DEFAULT '',
  product_name text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  variant text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  qty integer NOT NULL DEFAULT 1,
  unit_price_inr integer NOT NULL DEFAULT 0,
  gst_percent integer NOT NULL DEFAULT 18,
  line_total_inr integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid,
  order_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  current_status text NOT NULL DEFAULT 'Order Placed',
  courier_name text NOT NULL DEFAULT '',
  tracking_courier text NOT NULL DEFAULT '',
  tracking_number text NOT NULL DEFAULT '',
  tracking_url text NOT NULL DEFAULT '',
  dispatch_date text NOT NULL DEFAULT '',
  estimated_delivery text NOT NULL DEFAULT '',
  status_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.printing_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  file_format text NOT NULL DEFAULT '',
  file_size bigint NOT NULL DEFAULT 0,
  file_size_bytes bigint NOT NULL DEFAULT 0,
  file_path text NOT NULL DEFAULT '',
  file_storage_path text NOT NULL DEFAULT '',
  storage_bucket text NOT NULL DEFAULT 'printing-files',
  technology text NOT NULL DEFAULT 'FDM',
  material_name text NOT NULL DEFAULT 'PLA+',
  color_name text NOT NULL DEFAULT 'Black',
  quoted_price integer,
  total_inr integer NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pending',
  refund_status text NOT NULL DEFAULT 'none',
  payment_id text NOT NULL DEFAULT '',
  razorpay_order_id text NOT NULL DEFAULT '',
  razorpay_payment_id text NOT NULL DEFAULT '',
  order_status text NOT NULL DEFAULT 'Uploaded',
  printing_status text NOT NULL DEFAULT 'Uploaded',
  rejection_reason text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.printing_3d_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  file_format text NOT NULL DEFAULT '',
  file_size_bytes bigint NOT NULL DEFAULT 0,
  storage_bucket text NOT NULL DEFAULT 'printing-files',
  storage_path text NOT NULL DEFAULT '',
  file_kind text NOT NULL DEFAULT 'original',
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

-- 2.10 Enquiries & Enquiry Attachments (All Enquiry Verticals)
CREATE TABLE IF NOT EXISTS public.customer_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text UNIQUE NOT NULL,
  enquiry_source text NOT NULL DEFAULT 'project',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  quoted_price_inr integer,
  admin_response text NOT NULL DEFAULT '',
  rejection_reason text NOT NULL DEFAULT '',
  rejected_by text NOT NULL DEFAULT '',
  rejected_at timestamptz,
  status text NOT NULL DEFAULT 'Pending',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_name text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  company_or_college text NOT NULL DEFAULT '',
  project_title text NOT NULL DEFAULT '',
  project_category text NOT NULL DEFAULT '',
  project_type text NOT NULL DEFAULT '',
  project_description text NOT NULL DEFAULT '',
  estimated_budget text NOT NULL DEFAULT '',
  target_completion_date text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending',
  assigned_engineer text NOT NULL DEFAULT '',
  rejection_reason text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pcb_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  customer_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  board_dimensions_mm text NOT NULL DEFAULT '',
  layer_count integer NOT NULL DEFAULT 2,
  board_quantity integer NOT NULL DEFAULT 5,
  assembly_required boolean NOT NULL DEFAULT false,
  surface_finish text NOT NULL DEFAULT 'HASL Lead-Free',
  special_instructions text NOT NULL DEFAULT '',
  quoted_amount_inr integer,
  payment_status text NOT NULL DEFAULT 'pending',
  status text NOT NULL DEFAULT 'Pending',
  rejection_reason text NOT NULL DEFAULT '',
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pcb_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  file_kind text NOT NULL DEFAULT 'gerber',
  file_size_bytes bigint NOT NULL DEFAULT 0,
  storage_bucket text NOT NULL DEFAULT 'pcb-files',
  storage_path text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.b2b_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  company_name text NOT NULL,
  contact_person text NOT NULL,
  email text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  gstin text NOT NULL DEFAULT '',
  requirement_category text NOT NULL DEFAULT 'Bulk Hardware',
  quantity integer NOT NULL DEFAULT 10,
  technical_specs text NOT NULL DEFAULT '',
  expected_delivery_date text NOT NULL DEFAULT '',
  shipping_location text NOT NULL DEFAULT '',
  quoted_amount_inr integer,
  volume_discount_percent integer NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pending',
  status text NOT NULL DEFAULT 'Pending',
  rejection_reason text NOT NULL DEFAULT '',
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  full_name text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  district text NOT NULL DEFAULT '',
  organization_or_farm_name text NOT NULL DEFAULT '',
  interested_product text NOT NULL DEFAULT '',
  product_slug text NOT NULL DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  intended_application text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending',
  assigned_staff text NOT NULL DEFAULT '',
  internal_notes text NOT NULL DEFAULT '',
  rejection_reason text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  name text NOT NULL,
  email text NOT NULL,
  mobile text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'General',
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'Pending',
  staff_reply text NOT NULL DEFAULT '',
  rejection_reason text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS web_platform.enquiry_attachments (
  id serial PRIMARY KEY,
  enquiry_source text NOT NULL,
  enquiry_id integer NOT NULL,
  enquiry_number text NOT NULL DEFAULT '',
  user_id integer REFERENCES web_platform.users(id) ON DELETE SET NULL,
  customer_id text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  mime_type text NOT NULL DEFAULT 'application/octet-stream',
  size_bytes integer NOT NULL DEFAULT 0,
  storage_bucket text NOT NULL DEFAULT 'customer-uploads',
  storage_path text NOT NULL,
  uploaded_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enquiry_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_source text NOT NULL,
  enquiry_id bigint NOT NULL DEFAULT 0,
  enquiry_number text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  mime_type text NOT NULL DEFAULT 'application/octet-stream',
  size_bytes bigint NOT NULL DEFAULT 0,
  storage_bucket text NOT NULL DEFAULT 'customer-uploads',
  storage_path text NOT NULL,
  uploaded_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.11 Payments, Refunds, Invoices, Projects, Quotations & Agreements
CREATE TABLE IF NOT EXISTS public.razorpay_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  entity_type text NOT NULL DEFAULT 'store_order',
  entity_ref text NOT NULL DEFAULT '',
  razorpay_order_id text NOT NULL DEFAULT '',
  razorpay_payment_id text,
  amount_inr integer NOT NULL DEFAULT 0,
  amount_paise integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'INR',
  mode text NOT NULL DEFAULT 'test_mode',
  status text NOT NULL DEFAULT 'pending',
  error_code text NOT NULL DEFAULT '',
  failure_reason text NOT NULL DEFAULT '',
  refund_status text NOT NULL DEFAULT 'none',
  refunded_amount_inr integer NOT NULL DEFAULT 0,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Repair empty leftover public.payments table where customer_id/order_id had UUID mismatch
DO $$
DECLARE
  v_row_count integer := 0;
  v_cust_udt text;
BEGIN
  IF to_regclass('public.payments') IS NOT NULL THEN
    SELECT udt_name INTO v_cust_udt
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'customer_id';

    IF v_cust_udt = 'uuid' THEN
      EXECUTE 'SELECT COUNT(*)::int FROM public.payments' INTO v_row_count;
      IF v_row_count = 0 THEN
        ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_customer_id_fkey;
        ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_order_id_fkey;
        ALTER TABLE public.payments ALTER COLUMN customer_id DROP NOT NULL;
        ALTER TABLE public.payments ALTER COLUMN order_id DROP NOT NULL;
        ALTER TABLE public.payments ALTER COLUMN customer_id TYPE bigint USING NULL::bigint;
        ALTER TABLE public.payments ALTER COLUMN order_id TYPE text USING NULL::text;
      END IF;
    END IF;
  END IF;
END $$;

ALTER TABLE IF EXISTS public.payments
  ADD COLUMN IF NOT EXISTS customer_db_id bigint,
  ADD COLUMN IF NOT EXISTS auth_user_id uuid,
  ADD COLUMN IF NOT EXISTS user_uid text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS customer_code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_ref text,
  ADD COLUMN IF NOT EXISTS entity_type text NOT NULL DEFAULT 'store_order',
  ADD COLUMN IF NOT EXISTS entity_ref text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.payment_refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_ref text UNIQUE NOT NULL,
  customer_db_id bigint,
  razorpay_payment_id text NOT NULL,
  razorpay_refund_id text,
  amount_inr integer NOT NULL DEFAULT 0,
  amount_paise integer NOT NULL DEFAULT 0,
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  initiated_by text NOT NULL DEFAULT '',
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  project_code text NOT NULL DEFAULT '',
  payment_ref text NOT NULL DEFAULT '',
  amount_inr integer NOT NULL DEFAULT 0,
  storage_bucket text NOT NULL DEFAULT 'payment-receipts',
  storage_path text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  entity_type text NOT NULL DEFAULT 'store_order',
  entity_id integer NOT NULL DEFAULT 0,
  doc_type text NOT NULL DEFAULT 'tax_invoice',
  amount_inr integer NOT NULL DEFAULT 0,
  gst_inr integer NOT NULL DEFAULT 0,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  storage_bucket text NOT NULL DEFAULT 'invoices-pdf',
  pdf_storage_path text NOT NULL DEFAULT '',
  pdf_generated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text UNIQUE NOT NULL,
  enquiry_number text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  title text NOT NULL,
  assigned_engineer text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Project Development Started',
  progress_percent integer NOT NULL DEFAULT 0,
  total_amount_inr integer NOT NULL DEFAULT 0,
  paid_amount_inr integer NOT NULL DEFAULT 0,
  balance_amount_inr integer NOT NULL DEFAULT 0,
  handover_unlocked boolean NOT NULL DEFAULT false,
  completion_certificate_number text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text UNIQUE NOT NULL,
  enquiry_number text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  title text NOT NULL,
  assigned_engineer text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Project Development Started',
  progress_percent integer NOT NULL DEFAULT 0,
  total_amount_inr integer NOT NULL DEFAULT 0,
  paid_amount_inr integer NOT NULL DEFAULT 0,
  balance_amount_inr integer NOT NULL DEFAULT 0,
  handover_unlocked boolean NOT NULL DEFAULT false,
  completion_certificate_number text NOT NULL DEFAULT '',
  documents jsonb NOT NULL DEFAULT '[]'::jsonb,
  updates jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_number text UNIQUE NOT NULL,
  enquiry_number text NOT NULL DEFAULT '',
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  subtotal_inr integer NOT NULL DEFAULT 0,
  gst_inr integer NOT NULL DEFAULT 0,
  total_amount_inr integer NOT NULL DEFAULT 0,
  paid_amount_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Draft',
  storage_bucket text NOT NULL DEFAULT 'quotations',
  pdf_storage_path text NOT NULL DEFAULT '',
  valid_until timestamptz,
  line_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  rejection_reason text NOT NULL DEFAULT '',
  is_deleted boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  archived_reason text NOT NULL DEFAULT '',
  archived_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_payment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL DEFAULT '',
  quotation_number text NOT NULL DEFAULT '',
  customer_db_id bigint,
  user_uid text NOT NULL DEFAULT '',
  total_amount_inr integer NOT NULL DEFAULT 0,
  advance_amount_inr integer NOT NULL DEFAULT 0,
  balance_amount_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL DEFAULT '',
  installment_number integer NOT NULL DEFAULT 1,
  customer_db_id bigint,
  user_uid text NOT NULL DEFAULT '',
  amount_inr integer NOT NULL DEFAULT 0,
  paid_amount_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pending',
  due_date timestamptz,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref text UNIQUE NOT NULL,
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  installment_number integer NOT NULL DEFAULT 1,
  amount_inr integer NOT NULL DEFAULT 0,
  razorpay_order_id text NOT NULL DEFAULT '',
  razorpay_payment_id text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text NOT NULL DEFAULT '',
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'project-attachments',
  storage_path text NOT NULL DEFAULT '',
  size_bytes bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number text NOT NULL DEFAULT '',
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  sender_name text NOT NULL DEFAULT '',
  sender_role text NOT NULL DEFAULT 'customer',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  user_uid text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  progress_percent integer NOT NULL DEFAULT 0,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_handover (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  document_title text NOT NULL,
  document_type text NOT NULL DEFAULT 'handover',
  storage_bucket text NOT NULL DEFAULT 'project-documents',
  storage_path text NOT NULL DEFAULT '',
  unlocked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL DEFAULT '',
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5,
  comment text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Upgrade existing public.project_agreements in place
ALTER TABLE IF EXISTS public.project_agreements
  ADD COLUMN IF NOT EXISTS customer_db_id bigint,
  ADD COLUMN IF NOT EXISTS auth_user_id uuid,
  ADD COLUMN IF NOT EXISTS accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS accepted_by_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS accepted_by_email text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS acceptance_ip text NOT NULL DEFAULT '';

-- 2.12 Notifications, Support Tickets, Wishlists, Reviews & Activity Logs
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  title text NOT NULL,
  message text NOT NULL,
  category text NOT NULL DEFAULT 'system',
  link text NOT NULL DEFAULT '/my-account',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  service_category text NOT NULL DEFAULT 'General',
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'Open',
  priority text NOT NULL DEFAULT 'Normal',
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  sender_name text NOT NULL,
  sender_role text NOT NULL DEFAULT 'customer',
  message text NOT NULL DEFAULT '',
  message_text text NOT NULL DEFAULT '',
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  product_id integer NOT NULL,
  product_slug text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_uid, product_id)
);

CREATE TABLE IF NOT EXISTS public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id integer NOT NULL,
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  author_name text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5,
  comment text NOT NULL DEFAULT '',
  verified_purchase boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_db_id bigint,
  auth_user_id uuid,
  user_uid text NOT NULL DEFAULT '',
  customer_id text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  action text NOT NULL,
  category text NOT NULL DEFAULT 'account',
  entity_type text NOT NULL DEFAULT 'customer',
  entity_id text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_uid text NOT NULL DEFAULT '',
  actor_email text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity_type text NOT NULL DEFAULT '',
  entity_id text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);


-- =============================================================================
-- SQL 3: PRIMARY KEYS, FOREIGN KEYS AND RELATIONSHIPS (TYPE-SAFE BIGINT LINKS)
-- =============================================================================
DO $$
DECLARE
  v_cust_udt text;
  v_pay_cust_udt text;
BEGIN
  SELECT udt_name INTO v_cust_udt
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'customers' AND column_name = 'id';

  -- Ensure public.customer_addresses.customer_id references public.customers(id)
  IF to_regclass('public.customer_addresses') IS NOT NULL AND v_cust_udt = 'int8' THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conrelid = 'public.customer_addresses'::regclass
        AND conname = 'customer_addresses_customer_id_fkey'
    ) THEN
      ALTER TABLE public.customer_addresses
        ADD CONSTRAINT customer_addresses_customer_id_fkey
        FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE RESTRICT;
    END IF;
  END IF;

  -- Ensure public.payments.customer_id references public.customers(id) if int8
  IF to_regclass('public.payments') IS NOT NULL AND v_cust_udt = 'int8' THEN
    SELECT udt_name INTO v_pay_cust_udt
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'customer_id';

    IF v_pay_cust_udt = 'int8' AND NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conrelid = 'public.payments'::regclass
        AND conname = 'payments_customer_id_fkey'
    ) THEN
      ALTER TABLE public.payments
        ADD CONSTRAINT payments_customer_id_fkey
        FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE RESTRICT;
    END IF;
  END IF;

  -- Helper loop for all public.* tables using customer_db_id BIGINT -> public.customers(id)
  IF v_cust_udt = 'int8' THEN
    DECLARE
      t_name text;
      fk_name text;
    BEGIN
      FOREACH t_name IN ARRAY ARRAY[
        'customer_profiles',
        'service_records',
        'customer_carts',
        'customer_cart_items',
        'store_orders',
        'order_items',
        'order_tracking',
        'printing_orders',
        'printing_3d_files',
        'customer_enquiries',
        'project_registrations',
        'pcb_enquiries',
        'pcb_files',
        'b2b_enquiries',
        'product_enquiries',
        'contact_enquiries',
        'enquiry_attachments',
        'razorpay_payments',
        'payment_refunds',
        'payment_receipts',
        'invoices',
        'projects',
        'customer_projects',
        'project_quotations',
        'project_payment_plans',
        'project_installments',
        'project_payments',
        'project_attachments',
        'project_messages',
        'project_updates',
        'project_handover',
        'project_reviews',
        'project_agreements',
        'notifications',
        'support_tickets',
        'support_messages',
        'wishlists',
        'product_reviews',
        'customer_activity_logs'
      ] LOOP
        fk_name := t_name || '_customer_db_id_fkey';
        IF to_regclass('public.' || t_name) IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conrelid = ('public.' || t_name)::regclass
            AND conname = fk_name
        ) THEN
          EXECUTE format(
            'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (customer_db_id) REFERENCES public.customers(id) ON DELETE RESTRICT;',
            t_name, fk_name
          );
        END IF;
      END LOOP;
    END;
  END IF;

  -- Service, Cart, Order & Product relational Foreign Keys
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.service_records'::regclass AND conname = 'service_records_service_id_fkey') THEN
    ALTER TABLE public.service_records
      ADD CONSTRAINT service_records_service_id_fkey
      FOREIGN KEY (service_id) REFERENCES public.services(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.ecommerce_products'::regclass AND conname = 'ecommerce_products_category_slug_fkey') THEN
    ALTER TABLE public.ecommerce_products
      ADD CONSTRAINT ecommerce_products_category_slug_fkey
      FOREIGN KEY (category_slug) REFERENCES public.ecommerce_categories(slug) ON UPDATE CASCADE ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.customer_cart_items'::regclass AND conname = 'customer_cart_items_cart_id_fkey') THEN
    ALTER TABLE public.customer_cart_items
      ADD CONSTRAINT customer_cart_items_cart_id_fkey
      FOREIGN KEY (cart_id) REFERENCES public.customer_carts(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.customer_cart_items'::regclass AND conname = 'customer_cart_items_service_id_fkey') THEN
    ALTER TABLE public.customer_cart_items
      ADD CONSTRAINT customer_cart_items_service_id_fkey
      FOREIGN KEY (service_id) REFERENCES public.services(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.order_items'::regclass AND conname = 'order_items_order_id_fkey') THEN
    ALTER TABLE public.order_items
      ADD CONSTRAINT order_items_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.store_orders(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.order_tracking'::regclass AND conname = 'order_tracking_order_id_fkey') THEN
    ALTER TABLE public.order_tracking
      ADD CONSTRAINT order_tracking_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.store_orders(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Non-conflicting Compatibility Views (never overwrites KRASHIVANTRI public.orders)
CREATE OR REPLACE VIEW public.carts AS SELECT * FROM public.customer_carts;
CREATE OR REPLACE VIEW public.cart_items AS SELECT * FROM public.customer_cart_items;
CREATE OR REPLACE VIEW public.quotations AS SELECT * FROM public.project_quotations;
CREATE OR REPLACE VIEW public.agreements AS SELECT * FROM public.project_agreements;
CREATE OR REPLACE VIEW public.enquiries AS SELECT * FROM public.customer_enquiries;
CREATE OR REPLACE VIEW public.products AS SELECT * FROM public.ecommerce_products;


-- =============================================================================
-- SQL 4: INDEXES AND CONSTRAINTS
-- =============================================================================
CREATE UNIQUE INDEX IF NOT EXISTS idx_pub_cust_addr_source_id
  ON public.customer_addresses (source_address_id)
  WHERE source_address_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_pub_cust_addr_uid ON public.customer_addresses (user_uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_cust_addr_custdb ON public.customer_addresses (customer_id) WHERE customer_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pub_service_records_uid ON public.service_records (user_uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_service_records_custdb ON public.service_records (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_service_records_src ON public.service_records (source_entity_type, source_entity_id);
CREATE INDEX IF NOT EXISTS idx_pub_enq_uid ON public.customer_enquiries (user_uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_enq_custdb ON public.customer_enquiries (customer_db_id, status);
CREATE INDEX IF NOT EXISTS idx_pub_enq_att_ref ON public.enquiry_attachments (enquiry_source, enquiry_number);
CREATE INDEX IF NOT EXISTS idx_pub_carts_custdb ON public.customer_carts (customer_db_id);
CREATE INDEX IF NOT EXISTS idx_pub_cart_items_cart ON public.customer_cart_items (cart_id);
CREATE INDEX IF NOT EXISTS idx_pub_cart_items_uid ON public.customer_cart_items (user_uid);
CREATE INDEX IF NOT EXISTS idx_pub_store_orders_uid ON public.store_orders (user_uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_store_orders_custdb ON public.store_orders (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_store_orders_rzp ON public.store_orders (razorpay_order_id, razorpay_payment_id);
CREATE INDEX IF NOT EXISTS idx_pub_order_items_order_num ON public.order_items (order_number);
CREATE INDEX IF NOT EXISTS idx_pub_rzp_payments_custdb ON public.razorpay_payments (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_quotations_custdb ON public.project_quotations (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_agreements_custdb ON public.project_agreements (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_notifications_uid ON public.notifications (user_uid, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_cust_logs_custdb ON public.customer_activity_logs (customer_db_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_admin_logs_created ON public.admin_activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pub_guest_carts_expires ON public.guest_carts (expires_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_pub_printing_3d_files_order_path ON public.printing_3d_files (order_number, storage_path);

-- Check constraints (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_cart_items_qty_pos' AND conrelid = 'public.customer_cart_items'::regclass) THEN
    ALTER TABLE public.customer_cart_items ADD CONSTRAINT chk_cart_items_qty_pos CHECK (quantity > 0 AND qty > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_store_orders_total_nonneg' AND conrelid = 'public.store_orders'::regclass) THEN
    ALTER TABLE public.store_orders ADD CONSTRAINT chk_store_orders_total_nonneg CHECK (total_inr >= 0 AND subtotal_inr >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_service_records_qty_pos' AND conrelid = 'public.service_records'::regclass) THEN
    ALTER TABLE public.service_records ADD CONSTRAINT chk_service_records_qty_pos CHECK (quantity > 0 AND total_amount_inr >= 0);
  END IF;
END $$;


-- =============================================================================
-- SQL 5: UPDATED_AT & CUSTOMER AUTO-LINK TRIGGERS AND FUNCTIONS
-- =============================================================================
CREATE OR REPLACE FUNCTION public.fn_ntf_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Automatically resolve public.customers.id (BIGINT) & auth_user_id (UUID)
-- from customer_id ('NTF-CUST-...'), user_uid, or email without failing legacy sync
CREATE OR REPLACE FUNCTION public.fn_ntf_resolve_customer_refs()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_cust_pk bigint;
  v_auth_uid uuid;
  v_cust_code text;
  v_row jsonb;
  v_uid_text text;
  v_code_text text;
  v_email_text text;
BEGIN
  v_row := to_jsonb(NEW);
  v_uid_text := COALESCE(NULLIF(BTRIM(v_row ->> 'user_uid'), ''), NULLIF(BTRIM(v_row ->> 'auth_user_id'), ''), '');
  v_code_text := COALESCE(NULLIF(BTRIM(v_row ->> 'customer_id'), ''), NULLIF(BTRIM(v_row ->> 'customer_code'), ''), '');
  v_email_text := LOWER(COALESCE(NULLIF(BTRIM(v_row ->> 'customer_email'), ''), NULLIF(BTRIM(v_row ->> 'email'), ''), ''));

  IF v_row ? 'customer_db_id' AND NULLIF(v_row ->> 'customer_db_id', '') IS NULL THEN
    SELECT c.id, c.auth_user_id, c.customer_id
    INTO v_cust_pk, v_auth_uid, v_cust_code
    FROM public.customers c
    WHERE (v_code_text <> '' AND c.customer_id = v_code_text)
       OR (v_uid_text ~* '^[0-9a-f-]{36}$' AND c.auth_user_id = v_uid_text::uuid)
       OR (v_uid_text <> '' AND c.user_uid = v_uid_text)
       OR (v_email_text <> '' AND LOWER(c.email) = v_email_text)
    ORDER BY c.id ASC
    LIMIT 1;

    IF v_cust_pk IS NOT NULL THEN
      NEW.customer_db_id := v_cust_pk;
    END IF;
    IF (v_row ? 'auth_user_id') AND NULLIF(v_row ->> 'auth_user_id', '') IS NULL AND v_auth_uid IS NOT NULL THEN
      NEW.auth_user_id := v_auth_uid;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Specific trigger for public.customer_addresses (maps customer_id BIGINT too)
CREATE OR REPLACE FUNCTION public.fn_ntf_resolve_address_customer()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_cust_pk bigint;
  v_auth_uid uuid;
BEGIN
  IF NEW.customer_id IS NULL THEN
    SELECT c.id, c.auth_user_id
    INTO v_cust_pk, v_auth_uid
    FROM public.customers c
    WHERE (COALESCE(NEW.customer_code, '') <> '' AND c.customer_id = NEW.customer_code)
       OR (NEW.auth_user_id IS NOT NULL AND c.auth_user_id = NEW.auth_user_id)
       OR (COALESCE(NEW.user_uid, '') ~* '^[0-9a-f-]{36}$' AND c.auth_user_id = NEW.user_uid::uuid)
       OR (COALESCE(NEW.user_uid, '') <> '' AND c.user_uid = NEW.user_uid)
    ORDER BY c.id ASC
    LIMIT 1;

    NEW.customer_id := v_cust_pk;
    IF NEW.auth_user_id IS NULL AND v_auth_uid IS NOT NULL THEN
      NEW.auth_user_id := v_auth_uid;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_pub_cust_addr_resolve ON public.customer_addresses;
CREATE TRIGGER trg_pub_cust_addr_resolve
  BEFORE INSERT OR UPDATE ON public.customer_addresses
  FOR EACH ROW EXECUTE FUNCTION public.fn_ntf_resolve_address_customer();

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'customer_profiles',
    'customer_addresses',
    'services',
    'service_records',
    'ecommerce_categories',
    'ecommerce_products',
    'guest_carts',
    'customer_carts',
    'customer_cart_items',
    'store_orders',
    'order_tracking',
    'printing_orders',
    'customer_enquiries',
    'project_registrations',
    'pcb_enquiries',
    'b2b_enquiries',
    'product_enquiries',
    'contact_enquiries',
    'razorpay_payments',
    'payment_refunds',
    'invoices',
    'projects',
    'customer_projects',
    'project_quotations',
    'project_payment_plans',
    'project_installments',
    'project_agreements',
    'support_tickets'
  ] LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
      EXECUTE format(
        'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.fn_ntf_set_updated_at();',
        tbl, tbl
      );
    END IF;
  END LOOP;

  FOREACH tbl IN ARRAY ARRAY[
    'service_records',
    'customer_carts',
    'customer_cart_items',
    'store_orders',
    'customer_enquiries',
    'enquiry_attachments',
    'razorpay_payments',
    'project_quotations',
    'project_agreements',
    'notifications',
    'customer_activity_logs'
  ] LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_resolve_customer ON public.%I;', tbl, tbl);
      EXECUTE format(
        'CREATE TRIGGER trg_%I_resolve_customer BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.fn_ntf_resolve_customer_refs();',
        tbl, tbl
      );
    END IF;
  END LOOP;
END $$;


-- =============================================================================
-- SQL 6: ROW LEVEL SECURITY (RLS) ENABLEMENT
-- =============================================================================
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'customers',
    'customer_profiles',
    'customer_addresses',
    'services',
    'service_records',
    'ecommerce_categories',
    'ecommerce_products',
    'guest_carts',
    'customer_carts',
    'customer_cart_items',
    'store_orders',
    'order_items',
    'order_tracking',
    'printing_orders',
    'printing_3d_files',
    'customer_enquiries',
    'project_registrations',
    'pcb_enquiries',
    'pcb_files',
    'b2b_enquiries',
    'product_enquiries',
    'contact_enquiries',
    'enquiry_attachments',
    'payments',
    'razorpay_payments',
    'payment_refunds',
    'payment_receipts',
    'invoices',
    'projects',
    'customer_projects',
    'project_quotations',
    'project_payment_plans',
    'project_installments',
    'project_payments',
    'project_attachments',
    'project_messages',
    'project_updates',
    'project_handover',
    'project_reviews',
    'project_agreements',
    'notifications',
    'support_tickets',
    'support_messages',
    'wishlists',
    'product_reviews',
    'customer_activity_logs',
    'admin_activity_logs'
  ] LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    END IF;
  END LOOP;
END $$;


-- =============================================================================
-- SQL 7: COMPLETE CUSTOMER RLS POLICIES (AUTH.UID() OWNERSHIP ONLY)
-- =============================================================================
-- Public read-only catalog policies
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read" ON public.services
  FOR SELECT USING (is_active = true OR public.is_ntf_admin());

DROP POLICY IF EXISTS "ecom_categories_public_read" ON public.ecommerce_categories;
CREATE POLICY "ecom_categories_public_read" ON public.ecommerce_categories
  FOR SELECT USING (is_active = true OR public.is_ntf_admin());

DROP POLICY IF EXISTS "ecom_products_public_read" ON public.ecommerce_products;
CREATE POLICY "ecom_products_public_read" ON public.ecommerce_products
  FOR SELECT USING ((is_published = true AND is_deleted = false) OR public.is_ntf_admin());

-- Customer Profile & Addresses
DROP POLICY IF EXISTS "customer_profiles_self_rw" ON public.customer_profiles;
CREATE POLICY "customer_profiles_self_rw" ON public.customer_profiles
  FOR ALL USING (auth.uid() = id OR public.is_ntf_admin())
  WITH CHECK (auth.uid() = id OR public.is_ntf_admin());

DROP POLICY IF EXISTS "Customer manage own addresses" ON public.customer_addresses;
CREATE POLICY "Customer manage own addresses" ON public.customer_addresses
  FOR ALL USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid())
    OR public.is_ntf_admin()
  )
  WITH CHECK (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid())
    OR public.is_ntf_admin()
  );

-- Carts & Cart Items (one customer manages only own cart)
DROP POLICY IF EXISTS "Customer manage own carts" ON public.customer_carts;
CREATE POLICY "Customer manage own carts" ON public.customer_carts
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid OR public.is_ntf_admin())
  WITH CHECK (
    (
      (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
      AND (customer_db_id IS NULL OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_carts.customer_db_id AND c.auth_user_id = auth.uid()))
    )
    OR public.is_ntf_admin()
  );

DROP POLICY IF EXISTS "Customer manage own cart items" ON public.customer_cart_items;
CREATE POLICY "Customer manage own cart items" ON public.customer_cart_items
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid OR public.is_ntf_admin())
  WITH CHECK (
    (
      (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
      AND (customer_db_id IS NULL OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_cart_items.customer_db_id AND c.auth_user_id = auth.uid()))
    )
    OR public.is_ntf_admin()
  );

-- Service Records & Enquiries (Customer reads own & inserts initial pending requests; cannot forge admin statuses)
DROP POLICY IF EXISTS "service_records_customer_read" ON public.service_records;
CREATE POLICY "service_records_customer_read" ON public.service_records
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = service_records.customer_db_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "service_records_customer_insert" ON public.service_records;
CREATE POLICY "service_records_customer_insert" ON public.service_records
  FOR INSERT WITH CHECK (
    (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
    AND (customer_db_id IS NULL OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = service_records.customer_db_id AND c.auth_user_id = auth.uid()))
    AND status IN ('Pending', 'Submitted')
    AND admin_remarks = ''
    AND rejection_reason = ''
    AND archived_at IS NULL
    AND is_deleted = false
  );

DROP POLICY IF EXISTS "Customer read own enquiries" ON public.customer_enquiries;
CREATE POLICY "Customer read own enquiries" ON public.customer_enquiries
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_enquiries.customer_db_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Customer insert own enquiries" ON public.customer_enquiries;
CREATE POLICY "Customer insert own enquiries" ON public.customer_enquiries
  FOR INSERT WITH CHECK (
    (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
    AND (customer_db_id IS NULL OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_enquiries.customer_db_id AND c.auth_user_id = auth.uid()))
    AND status IN ('Pending', 'Submitted')
    AND quoted_price_inr IS NULL
    AND admin_response = ''
    AND rejection_reason = ''
    AND archived_at IS NULL
    AND is_deleted = false
  );

DROP POLICY IF EXISTS "enquiry_attachments_owner_or_admin" ON public.enquiry_attachments;
CREATE POLICY "enquiry_attachments_owner_or_admin" ON public.enquiry_attachments
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid OR public.is_ntf_admin());

DROP POLICY IF EXISTS "enquiry_attachments_insert" ON public.enquiry_attachments;
CREATE POLICY "enquiry_attachments_insert" ON public.enquiry_attachments
  FOR INSERT WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid OR public.is_ntf_admin());

-- Orders, Payments, Quotations, Invoices, Agreements (Customer READ-ONLY on financial/status records)
DROP POLICY IF EXISTS "Customer read own store orders" ON public.store_orders;
CREATE POLICY "Customer read own store orders" ON public.store_orders
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = store_orders.customer_db_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Customer read own order items" ON public.order_items;
CREATE POLICY "Customer read own order items" ON public.order_items
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own order tracking" ON public.order_tracking;
CREATE POLICY "Customer read own order tracking" ON public.order_tracking
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own payments" ON public.payments;
CREATE POLICY "Customer read own payments" ON public.payments
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = payments.customer_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Customer read own razorpay payments" ON public.razorpay_payments;
CREATE POLICY "Customer read own razorpay payments" ON public.razorpay_payments
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = razorpay_payments.customer_db_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Customer read own invoices" ON public.invoices;
CREATE POLICY "Customer read own invoices" ON public.invoices
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own quotations" ON public.project_quotations;
CREATE POLICY "Customer read own quotations" ON public.project_quotations
  FOR SELECT USING (
    auth.uid() = auth_user_id
    OR auth.uid()::text = user_uid
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = project_quotations.customer_db_id AND c.auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Customer read own projects" ON public.customer_projects;
CREATE POLICY "Customer read own projects" ON public.customer_projects
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own 3d files" ON public.printing_3d_files;
CREATE POLICY "Customer read own 3d files" ON public.printing_3d_files
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own pcb enquiries" ON public.pcb_enquiries;
CREATE POLICY "Customer manage own pcb enquiries" ON public.pcb_enquiries
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own pcb files" ON public.pcb_files;
CREATE POLICY "Customer read own pcb files" ON public.pcb_files
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own b2b enquiries" ON public.b2b_enquiries;
CREATE POLICY "Customer manage own b2b enquiries" ON public.b2b_enquiries
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own notifications" ON public.notifications;
CREATE POLICY "Customer manage own notifications" ON public.notifications
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
  WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own support tickets" ON public.support_tickets;
CREATE POLICY "Customer manage own support tickets" ON public.support_tickets
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
  WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own support messages" ON public.support_messages;
CREATE POLICY "Customer manage own support messages" ON public.support_messages
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
  WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer manage own wishlists" ON public.wishlists;
CREATE POLICY "Customer manage own wishlists" ON public.wishlists
  FOR ALL USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid)
  WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer insert own reviews" ON public.product_reviews;
CREATE POLICY "Customer insert own reviews" ON public.product_reviews
  FOR INSERT WITH CHECK (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);

DROP POLICY IF EXISTS "Customer read own activity logs" ON public.customer_activity_logs;
CREATE POLICY "Customer read own activity logs" ON public.customer_activity_logs
  FOR SELECT USING (auth.uid() = auth_user_id OR auth.uid()::text = user_uid);


-- =============================================================================
-- SQL 8: COMPLETE ADMIN RLS POLICIES (ADMIN & SERVICE_ROLE GOVERNANCE)
-- =============================================================================
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'services',
    'service_records',
    'ecommerce_categories',
    'ecommerce_products',
    'guest_carts',
    'customer_carts',
    'customer_cart_items',
    'store_orders',
    'order_items',
    'order_tracking',
    'printing_orders',
    'printing_3d_files',
    'customer_enquiries',
    'project_registrations',
    'pcb_enquiries',
    'pcb_files',
    'b2b_enquiries',
    'product_enquiries',
    'contact_enquiries',
    'enquiry_attachments',
    'payments',
    'razorpay_payments',
    'payment_refunds',
    'payment_receipts',
    'invoices',
    'projects',
    'customer_projects',
    'project_quotations',
    'project_payment_plans',
    'project_installments',
    'project_payments',
    'project_attachments',
    'project_messages',
    'project_updates',
    'project_handover',
    'project_reviews',
    'notifications',
    'support_tickets',
    'support_messages',
    'wishlists',
    'product_reviews',
    'customer_activity_logs',
    'admin_activity_logs'
  ] LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_admin_all', tbl);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL USING (public.is_ntf_admin()) WITH CHECK (public.is_ntf_admin());',
        tbl || '_admin_all', tbl
      );
    END IF;
  END LOOP;
END $$;


-- =============================================================================
-- SQL 9: SUPABASE STORAGE BUCKETS AND SECURITY POLICIES
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', true),
  ('media-library', 'media-library', true),
  ('customer-uploads', 'customer-uploads', false),
  ('printing-files', 'printing-files', false),
  ('pcb-files', 'pcb-files', false),
  ('project-attachments', 'project-attachments', false),
  ('project-documents', 'project-documents', false),
  ('project-agreements', 'project-agreements', false),
  ('agreements', 'agreements', false),
  ('quotations', 'quotations', false),
  ('invoices-pdf', 'invoices-pdf', false),
  ('payment-receipts', 'payment-receipts', false),
  ('support-files', 'support-files', false),
  ('signatures-stamps', 'signatures-stamps', false),
  ('company-assets', 'company-assets', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read product and media images" ON storage.objects;
CREATE POLICY "Public read product and media images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('product-images', 'media-library'));

DROP POLICY IF EXISTS "Customers manage own private folder objects" ON storage.objects;
CREATE POLICY "Customers manage own private folder objects"
  ON storage.objects FOR ALL
  USING (
    bucket_id IN (
      'customer-uploads', 'printing-files', 'pcb-files',
      'project-attachments', 'support-files'
    )
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id IN (
      'customer-uploads', 'printing-files', 'pcb-files',
      'project-attachments', 'support-files'
    )
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Customers read own issued documents" ON storage.objects;
CREATE POLICY "Customers read own issued documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN (
      'project-documents', 'project-agreements', 'agreements',
      'quotations', 'invoices-pdf', 'payment-receipts'
    )
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Admins manage all storage objects" ON storage.objects;
CREATE POLICY "Admins manage all storage objects"
  ON storage.objects FOR ALL
  USING (public.is_ntf_admin())
  WITH CHECK (public.is_ntf_admin());


-- =============================================================================
-- SQL 10: SAFE MIGRATION, SEEDING & NON-DESTRUCTIVE ARCHIVAL FUNCTIONS
-- =============================================================================
-- 10.1 Seed NexusTekFusion Services Catalog idempotently
INSERT INTO web_platform.services (service_code, name, slug, category, description, base_price_inr, gst_percent, options, is_active)
VALUES
  ('SRV-CUSTOM-ENG', 'Custom Engineering & R&D Project', 'custom-engineering-project', 'Engineering', 'End-to-end AI, ML, IoT, robotics, embedded systems, drone & custom product development.', 15000, 18, '{"milestones":["50% Advance","50% Handover"]}'::jsonb, true),
  ('SRV-3DP', 'Precision 3D Printing (FDM & SLA)', '3d-printing-rapid-prototyping', 'Manufacturing', 'Industrial FDM (PLA, PETG, PA12-CF, TPU), SLA resin 3D printing, CAD modelling & rapid prototyping.', 250, 18, '{"technologies":["FDM","SLA"]}'::jsonb, true),
  ('SRV-PCB', 'PCB Design & Fabrication', 'pcb-design-fabrication', 'PCB', 'Single & double-layer FR4 fabrication, Gerber verification, and PCBA assembly.', 950, 18, '{"layers":[1,2]}'::jsonb, true),
  ('SRV-AGRI-DRONE', 'KRASHIVANTRI Agricultural Drone Spraying', 'agricultural-drone-spraying', 'Agriculture', 'DGCA-compliant precision agricultural spraying, crop monitoring & DaaS operations.', 500, 18, '{"unit":"acre"}'::jsonb, true),
  ('SRV-DRONE-REPAIR', 'Drone Diagnostics, Repair & Calibration', 'drone-repair-calibration', 'Drone Services', 'Bench diagnostics, flight controller repair, motor/ESC replacement, battery inspection & calibration.', 999, 18, '{"modes":["service_centre","field_visit"]}'::jsonb, true),
  ('SRV-B2B-MFG', 'B2B Bulk Hardware & Fleet Manufacturing', 'b2b-bulk-manufacturing', 'B2B', 'Institutional and enterprise volume manufacturing for drones, enclosures, and electronics.', 25000, 18, '{"gstBilling":true}'::jsonb, true)
ON CONFLICT (service_code) DO NOTHING;

INSERT INTO public.services (service_code, name, slug, category, description, base_price_inr, gst_percent, options, is_active)
SELECT service_code, name, slug, category, description, base_price_inr, gst_percent, options, is_active
FROM web_platform.services
ON CONFLICT (service_code) DO NOTHING;

-- 10.2 Non-destructive rejection / archive function (never deletes customer history)
CREATE OR REPLACE FUNCTION public.ntf_archive_enquiry_or_service(
  p_table_name text,
  p_record_id uuid,
  p_new_status text,
  p_reason text,
  p_admin_id text,
  p_admin_email text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_allowed boolean := p_table_name IN ('customer_enquiries', 'service_records', 'pcb_enquiries', 'b2b_enquiries', 'product_enquiries', 'project_registrations');
BEGIN
  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Unsupported table for archival: %', p_table_name;
  END IF;
  IF NOT public.is_ntf_admin() THEN
    RAISE EXCEPTION 'Admin authorization required.';
  END IF;

  EXECUTE format(
    'UPDATE public.%I
     SET status = $1,
         rejection_reason = CASE WHEN $1 = ''Rejected'' THEN COALESCE(NULLIF($2, ''''), rejection_reason) ELSE rejection_reason END,
         is_deleted = CASE WHEN $1 = ''Archived'' THEN true ELSE is_deleted END,
         archived_at = COALESCE(archived_at, now()),
         archived_reason = COALESCE(NULLIF($2, ''''), archived_reason),
         archived_by = COALESCE(NULLIF($3, ''''), $4, ''admin''),
         updated_at = now()
     WHERE id = $5;',
    p_table_name
  )
  USING p_new_status, COALESCE(p_reason, ''), COALESCE(p_admin_id, ''), COALESCE(p_admin_email, ''), p_record_id;

  INSERT INTO public.admin_activity_logs (actor_uid, actor_email, action, entity_type, entity_id, details)
  VALUES (
    COALESCE(p_admin_id, ''),
    COALESCE(p_admin_email, ''),
    'ARCHIVE_OR_REJECT_' || UPPER(p_table_name),
    p_table_name,
    p_record_id::text,
    jsonb_build_object('new_status', p_new_status, 'reason', COALESCE(p_reason, ''))
  );
END;
$$;

-- 10.3 Safe Realtime Publication Registration
DO $$
DECLARE
  tbl text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH tbl IN ARRAY ARRAY[
      'services',
      'service_records',
      'enquiry_attachments',
      'customer_carts',
      'customer_cart_items',
      'customer_enquiries',
      'notifications',
      'store_orders',
      'project_agreements'
    ] LOOP
      IF EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = tbl AND c.relkind = 'r'
      ) AND NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', tbl);
      END IF;
    END LOOP;
  END IF;
END $$;

COMMIT;


-- =============================================================================
-- SQL 11: VERIFICATION AND TESTING QUERIES (READ-ONLY)
-- =============================================================================
-- 1. Confirm all expected public tables exist & RLS is enabled
SELECT
    t.table_name,
    c.relrowsecurity AS rls_enabled,
    (SELECT COUNT(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = t.table_name) AS policy_count
FROM information_schema.tables t
JOIN pg_class c ON c.relname = t.table_name
JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.table_schema
WHERE t.table_schema = 'public'
  AND t.table_type = 'BASE TABLE'
ORDER BY t.table_name;

-- 2. Confirm every FK referencing public.customers(id) uses compatible BIGINT types
SELECT
    conrelid::regclass AS child_table,
    conname AS fk_name,
    pg_get_constraintdef(oid) AS fk_definition
FROM pg_constraint
WHERE contype = 'f'
  AND confrelid = 'public.customers'::regclass
ORDER BY child_table::text, conname;

-- 3. Confirm Services catalog seeded & Storage buckets privacy settings
SELECT service_code, name, base_price_inr, is_active FROM public.services ORDER BY service_code;
SELECT id, name, public FROM storage.buckets ORDER BY id;
