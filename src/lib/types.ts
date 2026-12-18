export type Locale = "en" | "ml";

export interface Category {
  id: string;
  name: string;
  name_ml?: string | null;
  slug: string;
  description?: string | null;
  description_ml?: string | null;
  image_url?: string | null;
  metal_focus?: "gold" | "silver" | "both" | null;
  display_order: number;
  is_active: boolean;
}

export interface Collection {
  id: string;
  name: string;
  name_ml?: string | null;
  slug: string;
  subtitle?: string | null;
  description?: string | null;
  description_ml?: string | null;
  banner_image_url?: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  display_order: number;
}

export interface Product {
  id: string;
  product_code: string;
  name: string;
  name_ml?: string | null;
  slug: string;
  category_id?: string | null;
  category_slug?: string | null;
  category_name?: string | null;
  metal_type: "gold" | "silver";
  purity: string;
  approx_weight_grams?: number | null;
  size_info?: string | null;
  occasion?: string | null;
  description: string;
  description_ml?: string | null;
  making_charge_type: "percentage" | "fixed";
  making_charge_value: number;
  stone_details?: string | null;
  stone_charge: number;
  availability_status: "in_stock" | "made_to_order" | "out_of_stock" | "archived";
  is_featured: boolean;
  is_published: boolean;
  price_visible: boolean;
  confirmed_price?: number | null;
  hallmark_verified: boolean;
  hallmark_details?: string | null;
  is_demo: boolean;
  images: ProductImage[];
}

export interface MetalRate {
  id: string;
  rate_date: string;
  gold_24k_per_gram: number;
  gold_22k_per_gram: number;
  gold_18k_per_gram?: number | null;
  gold_22k_per_sovereign: number;
  silver_per_gram: number;
  silver_per_kg: number;
  rate_source: "store_manual" | "market_reference";
  notes?: string | null;
  is_demo: boolean;
  is_published: boolean;
  published_at: string;
}

export interface BusinessSettings {
  brand_name: string;
  primary_tagline: string;
  secondary_tagline: string;
  address_line1: string;
  address_line2: string;
  city_state_pin: string;
  landline: string;
  mobile: string;
  whatsapp_number: string;
  whatsapp_confirmed: boolean;
  email: string;
  opening_hours_mon_sat: string;
  sunday_hours: string;
  sunday_hours_confirmed: boolean;
  years_experience_text: string;
  years_experience_confirmed: boolean;
  certifications_verified: boolean;
  free_assessment_confirmed: boolean;
  facebook_url?: string | null;
  instagram_url?: string | null;
  youtube_url?: string | null;
  seo_title: string;
  seo_description: string;
}

export interface CalculatorSettings {
  gst_percentage: number;
  making_gst_percentage: number;
  default_gold_making_pct: number;
  default_silver_making_pct: number;
  disclaimer_text: string;
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  location?: string | null;
  rating: number;
  review_text: string;
  service_or_product?: string | null;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
}

export type RepairStatus =
  | "received"
  | "under_assessment"
  | "estimate_provided"
  | "customer_approval_pending"
  | "repair_in_progress"
  | "quality_inspection"
  | "ready_for_collection"
  | "completed";

export interface RepairStatusHistoryItem {
  id: string;
  status: RepairStatus;
  public_note?: string | null;
  created_at: string;
}

export interface PublicRepairTrackingResult {
  job_reference: string;
  item_description: string;
  service_type: string;
  current_status: RepairStatus;
  estimated_cost?: number | null;
  estimated_completion_date?: string | null;
  customer_approved: boolean;
  updated_at: string;
  history: RepairStatusHistoryItem[];
}
