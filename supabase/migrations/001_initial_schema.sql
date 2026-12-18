-- ============================================================================
-- VYSHAKH JEWELLERS - Initial Database Schema & Row-Level Security
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. ADMIN PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================================================
-- 2. CATEGORIES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ml TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  description_ml TEXT,
  image_url TEXT,
  metal_focus TEXT CHECK (metal_focus IN ('gold', 'silver', 'both')),
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. COLLECTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ml TEXT,
  slug TEXT NOT NULL UNIQUE,
  subtitle TEXT,
  description TEXT,
  description_ml TEXT,
  banner_image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. PRODUCTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_ml TEXT,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  metal_type TEXT NOT NULL CHECK (metal_type IN ('gold', 'silver')),
  purity TEXT NOT NULL,
  approx_weight_grams NUMERIC(8,3) CHECK (approx_weight_grams IS NULL OR approx_weight_grams >= 0),
  size_info TEXT,
  occasion TEXT,
  description TEXT NOT NULL,
  description_ml TEXT,
  making_charge_type TEXT DEFAULT 'percentage' CHECK (making_charge_type IN ('percentage', 'fixed')),
  making_charge_value NUMERIC(10,2) DEFAULT 0 CHECK (making_charge_value >= 0),
  stone_details TEXT,
  stone_charge NUMERIC(10,2) DEFAULT 0 CHECK (stone_charge >= 0),
  availability_status TEXT NOT NULL DEFAULT 'in_stock'
    CHECK (availability_status IN ('in_stock', 'made_to_order', 'out_of_stock', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  price_visible BOOLEAN NOT NULL DEFAULT FALSE,
  confirmed_price NUMERIC(12,2) CHECK (confirmed_price IS NULL OR confirmed_price >= 0),
  hallmark_verified BOOLEAN NOT NULL DEFAULT FALSE,
  hallmark_details TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_metal_published ON public.products(metal_type, is_published);

-- ============================================================================
-- 5. PRODUCT IMAGES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);

-- ============================================================================
-- 6. COLLECTION PRODUCTS (JOIN TABLE)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.collection_products (
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  display_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, product_id)
);

-- ============================================================================
-- 7. METAL RATES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.metal_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_date DATE NOT NULL DEFAULT CURRENT_DATE,
  gold_24k_per_gram NUMERIC(10,2) NOT NULL CHECK (gold_24k_per_gram > 0),
  gold_22k_per_gram NUMERIC(10,2) NOT NULL CHECK (gold_22k_per_gram > 0),
  gold_18k_per_gram NUMERIC(10,2) CHECK (gold_18k_per_gram IS NULL OR gold_18k_per_gram > 0),
  gold_22k_per_sovereign NUMERIC(10,2) GENERATED ALWAYS AS (gold_22k_per_gram * 8) STORED,
  silver_per_gram NUMERIC(10,2) NOT NULL CHECK (silver_per_gram > 0),
  silver_per_kg NUMERIC(12,2) NOT NULL CHECK (silver_per_kg > 0),
  rate_source TEXT NOT NULL DEFAULT 'store_manual' CHECK (rate_source IN ('store_manual', 'market_reference')),
  notes TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_metal_rates_published_at ON public.metal_rates(published_at DESC);

-- ============================================================================
-- 8. PRODUCT ENQUIRIES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_code TEXT,
  product_name TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  preferred_contact TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_contact IN ('whatsapp', 'phone', 'email')),
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  private_notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. SERVICE ENQUIRIES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.service_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  service_type TEXT NOT NULL,
  jewellery_type TEXT NOT NULL,
  issue_description TEXT NOT NULL,
  image_storage_path TEXT,
  preferred_date DATE,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'scheduled', 'converted_to_repair', 'closed')),
  private_notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 10. CUSTOM DESIGN REQUESTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.custom_design_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  jewellery_type TEXT NOT NULL,
  preferred_metal TEXT NOT NULL CHECK (preferred_metal IN ('gold', 'silver')),
  preferred_purity TEXT NOT NULL,
  estimated_budget TEXT,
  design_description TEXT NOT NULL,
  reference_image_paths TEXT[] DEFAULT '{}',
  preferred_contact TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_contact IN ('whatsapp', 'phone', 'email')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'consultation_scheduled', 'designing', 'quoted', 'closed')),
  private_notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 11. APPOINTMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  appointment_type TEXT NOT NULL CHECK (appointment_type IN ('showroom_visit', 'bridal_consultation', 'custom_design', 'repair_assessment', 'old_gold_exchange')),
  preferred_date DATE NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rescheduled', 'completed', 'cancelled')),
  private_notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 12. REPAIR JOBS & 13. REPAIR STATUS HISTORY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.repair_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  item_description TEXT NOT NULL,
  service_type TEXT NOT NULL,
  current_status TEXT NOT NULL DEFAULT 'received' CHECK (
    current_status IN (
      'received',
      'under_assessment',
      'estimate_provided',
      'customer_approval_pending',
      'repair_in_progress',
      'quality_inspection',
      'ready_for_collection',
      'completed'
    )
  ),
  estimated_cost NUMERIC(10,2) CHECK (estimated_cost IS NULL OR estimated_cost >= 0),
  estimated_completion_date DATE,
  customer_approved BOOLEAN NOT NULL DEFAULT FALSE,
  private_notes TEXT,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_repair_jobs_ref ON public.repair_jobs(job_reference);

CREATE TABLE IF NOT EXISTS public.repair_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repair_job_id UUID NOT NULL REFERENCES public.repair_jobs(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  public_note TEXT,
  internal_note TEXT,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_repair_history_job ON public.repair_status_history(repair_job_id, created_at DESC);

-- ============================================================================
-- 14. CUSTOMER REVIEWS (Verified only)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.customer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  location TEXT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  service_or_product TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 15. HOMEPAGE BANNERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.homepage_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  headline_ml TEXT,
  subheadline TEXT,
  subheadline_ml TEXT,
  cta_label TEXT,
  cta_href TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 16. BUSINESS SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.business_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Vyshakh Jewellers',
  primary_tagline TEXT NOT NULL DEFAULT 'Heritage. Purity. Elegance.',
  secondary_tagline TEXT NOT NULL DEFAULT 'Crafted with Tradition. Treasured for Generations.',
  address_line1 TEXT NOT NULL DEFAULT 'Puthenparakkal Building, M C Road',
  address_line2 TEXT NOT NULL DEFAULT 'Cross Junction, Thiruvalla',
  city_state_pin TEXT NOT NULL DEFAULT 'Pathanamthitta, Kerala – 689101, India',
  landline TEXT NOT NULL DEFAULT '+91 469 2604236',
  mobile TEXT NOT NULL DEFAULT '+91 6238907889',
  whatsapp_number TEXT NOT NULL DEFAULT '916238907889',
  whatsapp_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  email TEXT NOT NULL DEFAULT 'info@vyshakhjewellers.com',
  opening_hours_mon_sat TEXT NOT NULL DEFAULT '9:00 AM – 8:00 PM',
  sunday_hours TEXT NOT NULL DEFAULT 'By Appointment / Confirm with Store',
  sunday_hours_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  years_experience_text TEXT DEFAULT '30+ Years',
  years_experience_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  certifications_verified BOOLEAN NOT NULL DEFAULT FALSE,
  free_assessment_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  facebook_url TEXT DEFAULT 'https://www.facebook.com/vyshakh.thiruvalla/',
  instagram_url TEXT DEFAULT 'https://www.instagram.com/e.manikantan5?igsh=MWpmb3kzMWFmdTB3dg==',
  youtube_url TEXT,
  seo_title TEXT DEFAULT 'Vyshakh Jewellers | Heritage Gold & Silver Showroom in Thiruvalla, Kerala',
  seo_description TEXT DEFAULT 'Discover exquisite 22K gold, silver, and bridal jewellery crafted by master artisans in Thiruvalla, Kerala. In-house repair, restoration, and custom jewellery design.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 17. CALCULATOR SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.calculator_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  gst_percentage NUMERIC(5,2) NOT NULL DEFAULT 3.00 CHECK (gst_percentage >= 0),
  making_gst_percentage NUMERIC(5,2) NOT NULL DEFAULT 3.00 CHECK (making_gst_percentage >= 0),
  default_gold_making_pct NUMERIC(5,2) NOT NULL DEFAULT 8.00 CHECK (default_gold_making_pct >= 0),
  default_silver_making_pct NUMERIC(5,2) NOT NULL DEFAULT 12.00 CHECK (default_silver_making_pct >= 0),
  disclaimer_text TEXT NOT NULL DEFAULT 'All calculations are indicative estimates based on published store rates. Final jewellery weight, making charges, stone charges, and applicable taxes require in-store confirmation.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================
CREATE TRIGGER trg_admin_profiles_updated BEFORE UPDATE ON public.admin_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_categories_updated BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_collections_updated BEFORE UPDATE ON public.collections FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_product_enquiries_updated BEFORE UPDATE ON public.product_enquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_service_enquiries_updated BEFORE UPDATE ON public.service_enquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_custom_design_updated BEFORE UPDATE ON public.custom_design_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_appointments_updated BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_repair_jobs_updated BEFORE UPDATE ON public.repair_jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_homepage_banners_updated BEFORE UPDATE ON public.homepage_banners FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_business_settings_updated BEFORE UPDATE ON public.business_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_calculator_settings_updated BEFORE UPDATE ON public.calculator_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_design_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculator_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies for published/active storefront data
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active collections" ON public.collections FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read published products" ON public.products FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Public read product images" ON public.product_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.is_published = TRUE)
);
CREATE POLICY "Public read collection products" ON public.collection_products FOR SELECT USING (TRUE);
CREATE POLICY "Public read published rates" ON public.metal_rates FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Public read verified published reviews" ON public.customer_reviews FOR SELECT USING (is_verified = TRUE AND is_published = TRUE);
CREATE POLICY "Public read active banners" ON public.homepage_banners FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read business settings" ON public.business_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read calculator settings" ON public.calculator_settings FOR SELECT USING (TRUE);

-- Public insert policies for customer enquiries & appointments (with consent check)
CREATE POLICY "Public insert product enquiries" ON public.product_enquiries FOR INSERT WITH CHECK (consent_given = TRUE);
CREATE POLICY "Public insert service enquiries" ON public.service_enquiries FOR INSERT WITH CHECK (consent_given = TRUE);
CREATE POLICY "Public insert custom design requests" ON public.custom_design_requests FOR INSERT WITH CHECK (consent_given = TRUE);
CREATE POLICY "Public insert appointments" ON public.appointments FOR INSERT WITH CHECK (consent_given = TRUE);

-- Repair jobs & history: NEVER readable anonymously (only via verified server route or admin)
CREATE POLICY "Admin full access repair_jobs" ON public.repair_jobs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access repair_status_history" ON public.repair_status_history FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin full access on all management tables
CREATE POLICY "Admin read own profile" ON public.admin_profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Admin manage categories" ON public.categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage collections" ON public.collections FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage products" ON public.products FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage product_images" ON public.product_images FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage collection_products" ON public.collection_products FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage metal_rates" ON public.metal_rates FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage product_enquiries" ON public.product_enquiries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage service_enquiries" ON public.service_enquiries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage custom_design_requests" ON public.custom_design_requests FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage appointments" ON public.appointments FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage customer_reviews" ON public.customer_reviews FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage homepage_banners" ON public.homepage_banners FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage business_settings" ON public.business_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage calculator_settings" ON public.calculator_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage buckets (run in Supabase SQL editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('showroom-media', 'showroom-media', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('customer-uploads', 'customer-uploads', FALSE)
ON CONFLICT (id) DO NOTHING;
