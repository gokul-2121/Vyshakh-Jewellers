import { createServerSupabase } from "./supabase/server";
import {
  getLocalApprovedHistory,
  getLocalHistoryStats,
  getLocalPublishedBundle,
  REFERENCE_DISCLAIMER,
} from "./rates/local-store";
import { evaluateStaleRate } from "./rates/validator";
import type {
  CentralPublishedRateBundle,
  MetalRateHistoryRecord,
  MetalRateSettings,
  MetalRateSyncLogRecord,
  PublishedMetalRateRecord,
} from "./rates/types";
import type {
  BusinessSettings,
  CalculatorSettings,
  Category,
  Collection,
  CustomerReview,
  MetalRate,
  Product,
} from "./types";

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  brand_name: "Vyshakh Jewellers",
  primary_tagline: "Heritage. Purity. Elegance.",
  secondary_tagline: "Crafted with Tradition. Treasured for Generations.",
  address_line1: "Puthenparakkal Building, M C Road",
  address_line2: "Cross Junction, Thiruvalla",
  city_state_pin: "Pathanamthitta, Kerala – 689101, India",
  landline: "+91 469 2604236",
  mobile: "+91 6238907889",
  whatsapp_number: "916238907889",
  whatsapp_confirmed: false,
  email: "info@vyshakhjewellers.com",
  opening_hours_mon_sat: "9:00 AM – 8:00 PM",
  sunday_hours: "Hours subject to store confirmation",
  sunday_hours_confirmed: false,
  years_experience_text: "Generations of Trust",
  years_experience_confirmed: false,
  certifications_verified: false,
  free_assessment_confirmed: false,
  facebook_url: "https://www.facebook.com/vyshakh.thiruvalla/",
  instagram_url: "https://www.instagram.com/e.manikantan5?igsh=MWpmb3kzMWFmdTB3dg==",
  youtube_url: null,
  seo_title: "Vyshakh Jewellers | Heritage Gold & Silver Showroom in Thiruvalla, Kerala",
  seo_description:
    "Discover exquisite 22K gold, silver, and bridal jewellery crafted by master artisans in Thiruvalla, Kerala. In-house repair, restoration, and custom jewellery design.",
};

export const DEFAULT_CALCULATOR_SETTINGS: CalculatorSettings = {
  gst_percentage: 3,
  making_gst_percentage: 3,
  default_gold_making_pct: 8,
  default_silver_making_pct: 12,
  disclaimer_text: REFERENCE_DISCLAIMER,
};

export const DEMO_METAL_RATE: MetalRate = {
  id: "demo-rate-1",
  rate_date: new Date().toISOString().split("T")[0],
  gold_24k_per_gram: 8450,
  gold_22k_per_gram: 7745,
  gold_18k_per_gram: 6340,
  gold_22k_per_sovereign: 61960,
  silver_per_gram: 98,
  silver_per_kg: 98000,
  rate_source: "market_reference",
  notes: "Demonstration reference rate — pending store owner publication in Admin Dashboard.",
  is_demo: true,
  is_published: true,
  published_at: new Date().toISOString(),
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Gold Rings", name_ml: "സ്വർണ്ണ മോതിരങ്ങൾ", slug: "gold-rings", description: "Classic gold rings and wedding bands crafted in 22K gold.", image_url: "/images/gold-bangles-rings.jpg", metal_focus: "gold", display_order: 1, is_active: true },
  { id: "cat-2", name: "Chains", name_ml: "ചെയിനുകൾ", slug: "chains", description: "Everyday and statement gold chains in traditional and modern links.", image_url: "/images/product-necklaces.jpg", metal_focus: "gold", display_order: 2, is_active: true },
  { id: "cat-3", name: "Necklaces & Mala", name_ml: "നെക്ലേസുകൾ & മാലകൾ", slug: "necklaces-mala", description: "Traditional Kerala malas, temple necklaces, and heirloom chokers.", image_url: "/images/product-necklaces.jpg", metal_focus: "gold", display_order: 3, is_active: true },
  { id: "cat-4", name: "Bracelets", name_ml: "ബ്രേസ്‌ലെറ്റുകൾ", slug: "bracelets", description: "Diamond-cut and heritage gold bracelets.", image_url: "/images/gold-bangles-rings.jpg", metal_focus: "gold", display_order: 4, is_active: true },
  { id: "cat-5", name: "Bangles", name_ml: "വളകൾ", slug: "bangles", description: "Handcrafted gold and silver bangle sets.", image_url: "/images/gold-bangles-rings.jpg", metal_focus: "both", display_order: 5, is_active: true },
  { id: "cat-6", name: "Anklets", name_ml: "പാദസരങ്ങൾ", slug: "anklets", description: "Traditional gold and silver anklets with ghungroo bells.", image_url: "/images/silver-collection.jpg", metal_focus: "both", display_order: 6, is_active: true },
  { id: "cat-7", name: "Silver Jewellery", name_ml: "വെള്ളി ആഭരണങ്ങൾ", slug: "silver-jewellery", description: "Pure silver rings, chains, pendants, bangles, and anklets.", image_url: "/images/silver-collection.jpg", metal_focus: "silver", display_order: 7, is_active: true },
  { id: "cat-8", name: "Bridal Jewellery", name_ml: "വിവാഹ ആഭരണങ്ങൾ", slug: "bridal-jewellery", description: "Curated Kerala bridal ensembles and ceremonial gold sets.", image_url: "/images/hero-kerala-bridal.jpg", metal_focus: "gold", display_order: 8, is_active: true },
  { id: "cat-9", name: "Pendants", name_ml: "ലോക്കറ്റുകൾ", slug: "pendants", description: "Traditional and contemporary gold and silver pendants.", image_url: "/images/silver-collection.jpg", metal_focus: "both", display_order: 9, is_active: true },
  { id: "cat-10", name: "Earrings", name_ml: "കമ്മലുകൾ", slug: "earrings", description: "Jhumkas, studs, and bridal ear ornaments.", image_url: "/images/hero-kerala-bridal.jpg", metal_focus: "gold", display_order: 10, is_active: true },
  { id: "cat-11", name: "Men's Jewellery", name_ml: "പുരുഷന്മാരുടെ ആഭരണങ്ങൾ", slug: "mens-jewellery", description: "Classic men's chains, rings, and bracelets.", image_url: "/images/gold-bangles-rings.jpg", metal_focus: "gold", display_order: 11, is_active: true },
];

export const DEFAULT_COLLECTIONS: Collection[] = [
  { id: "col-1", name: "The Royal Heritage Collection", name_ml: "രാജകീയ പാരമ്പര്യ ശേഖരം", slug: "royal-heritage", subtitle: "Heirloom Kerala Craftsmanship", description: "Timeless 22K gold ornaments inspired by traditional Travancore artistry.", banner_image_url: "/images/hero-kerala-bridal.jpg", is_featured: true, is_active: true, display_order: 1 },
  { id: "col-2", name: "Treasures of Kerala", name_ml: "കേരളത്തിന്റെ നിധികൾ", slug: "treasures-of-kerala", subtitle: "Temple & Kasu Mala Classics", description: "Authentic Kerala malas, temple motifs, and ceremonial gold.", banner_image_url: "/images/product-necklaces.jpg", is_featured: true, is_active: true, display_order: 2 },
  { id: "col-3", name: "The Bridal Collection", name_ml: "വിവാഹ ശേഖരം", slug: "bridal-collection", subtitle: "For a Moment That Lasts Forever", description: "Bespoke bridal chokers, layered malas, and matching bangles.", banner_image_url: "/images/hero-kerala-bridal.jpg", is_featured: true, is_active: true, display_order: 3 },
  { id: "col-4", name: "Everyday Elegance", name_ml: "നിത്യഭംഗി", slug: "everyday-elegance", subtitle: "Lightweight Contemporary Gold", description: "Refined chains, rings, and bracelets designed for daily grace.", banner_image_url: "/images/gold-bangles-rings.jpg", is_featured: true, is_active: true, display_order: 4 },
  { id: "col-5", name: "Timeless Gold", name_ml: "ശാശ്വത സ്വർണ്ണം", slug: "timeless-gold", subtitle: "22K Classics", description: "Signature gold rings, wedding bands, and diamond-cut bracelets.", banner_image_url: "/images/gold-bangles-rings.jpg", is_featured: true, is_active: true, display_order: 5 },
  { id: "col-6", name: "The Silver Edit", name_ml: "സിൽവർ എഡിറ്റ്", slug: "silver-edit", subtitle: "Pure Sterling & Oxidised Silver", description: "Artisanal silver rings, pendants, bangles, and ghungroo anklets.", banner_image_url: "/images/silver-collection.jpg", is_featured: true, is_active: true, display_order: 6 },
];

export const MIGRATED_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    product_code: "VJ-G-001",
    name: "Classic Gold Ring",
    name_ml: "ക്ലാസിക് സ്വർണ്ണ മോതിരം",
    slug: "classic-gold-ring",
    category_slug: "gold-rings",
    category_name: "Gold Rings",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 4.5,
    size_info: "Customisable (Sizes 10–24)",
    occasion: "Everyday & Gifting",
    description: "22 Karat pure gold ring with intricate traditional design, finished by our in-house artisans.",
    making_charge_type: "percentage",
    making_charge_value: 8,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-1", product_id: "prod-1", image_url: "/images/gold-bangles-rings.jpg", alt_text: "Classic 22K Gold Ring by Vyshakh Jewellers Thiruvalla", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-2",
    product_code: "VJ-G-002",
    name: "Designer Wedding Band",
    name_ml: "ഡിസൈനർ വെഡ്ഡിംഗ് ബാൻഡ്",
    slug: "designer-wedding-band",
    category_slug: "gold-rings",
    category_name: "Gold Rings",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 6.0,
    size_info: "Customisable",
    occasion: "Wedding & Engagement",
    description: "Elegant wedding band with diamond-cut finish crafted for enduring comfort and brilliance.",
    making_charge_type: "percentage",
    making_charge_value: 8,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-2", product_id: "prod-2", image_url: "/images/gold-bangles-rings.jpg", alt_text: "Designer Gold Wedding Band at Vyshakh Jewellers", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-3",
    product_code: "VJ-G-003",
    name: "Traditional Mala",
    name_ml: "പരമ്പരാഗത മാല",
    slug: "traditional-mala",
    category_slug: "necklaces-mala",
    category_name: "Necklaces & Mala",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 32.0,
    size_info: "18–20 inches",
    occasion: "Bridal & Festive",
    description: "Authentic Kerala style gold mala with temple motifs, celebrating generations of regional artistry.",
    making_charge_type: "percentage",
    making_charge_value: 10,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-3", product_id: "prod-3", image_url: "/images/product-necklaces.jpg", alt_text: "Traditional Kerala Gold Mala Necklace", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-4",
    product_code: "VJ-G-004",
    name: "Modern Chain Necklace",
    name_ml: "മോഡേൺ ചെയിൻ നെക്ലേസ്",
    slug: "modern-chain-necklace",
    category_slug: "chains",
    category_name: "Chains",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 14.0,
    size_info: "18 inches",
    occasion: "Everyday Elegance",
    description: "Contemporary design gold chain for everyday elegance with secure clasp craftsmanship.",
    making_charge_type: "percentage",
    making_charge_value: 8,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-4", product_id: "prod-4", image_url: "/images/product-necklaces.jpg", alt_text: "Modern 22K Gold Chain Necklace", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-5",
    product_code: "VJ-G-005",
    name: "Gold Bangle Set",
    name_ml: "സ്വർണ്ണ വള സെറ്റ്",
    slug: "gold-bangle-set",
    category_slug: "bangles",
    category_name: "Bangles",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 36.0,
    size_info: "2.4 / 2.6 / 2.8",
    occasion: "Bridal & Festive",
    description: "Set of 4 matching gold bangles with delicate carved patterns.",
    making_charge_type: "percentage",
    making_charge_value: 9,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-5", product_id: "prod-5", image_url: "/images/gold-bangles-rings.jpg", alt_text: "Set of 4 Handcrafted 22K Gold Bangles", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-6",
    product_code: "VJ-G-006",
    name: "Diamond-Cut Bracelet",
    name_ml: "ഡയമണ്ട് കട്ട് ബ്രേസ്‌ലെറ്റ്",
    slug: "diamond-cut-bracelet",
    category_slug: "bracelets",
    category_name: "Bracelets",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 12.0,
    size_info: "7.5 inches",
    occasion: "Everyday & Party",
    description: "Exquisite bracelet with sparkling diamond-cut finish.",
    making_charge_type: "percentage",
    making_charge_value: 9,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-6", product_id: "prod-6", image_url: "/images/gold-bangles-rings.jpg", alt_text: "Diamond-Cut Gold Bracelet", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-7",
    product_code: "VJ-G-007",
    name: "Gold Anklet Pair",
    name_ml: "സ്വർണ്ണ പാദസരം",
    slug: "gold-anklet-pair",
    category_slug: "anklets",
    category_name: "Anklets",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 18.0,
    size_info: "10 inches",
    occasion: "Festive & Bridal",
    description: "Traditional gold anklets with bell charms and intricate handcrafted link work.",
    making_charge_type: "percentage",
    making_charge_value: 10,
    stone_charge: 0,
    availability_status: "made_to_order",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-7", product_id: "prod-7", image_url: "/images/hero-kerala-bridal.jpg", alt_text: "Traditional Gold Anklet Pair", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-8",
    product_code: "VJ-G-008",
    name: "Bridal Choker Set",
    name_ml: "ബ്രൈഡൽ ചോക്കർ സെറ്റ്",
    slug: "bridal-choker-set",
    category_slug: "bridal-jewellery",
    category_name: "Bridal Jewellery",
    metal_type: "gold",
    purity: "22K (916)",
    approx_weight_grams: 48.0,
    size_info: "Adjustable Silk Cord",
    occasion: "Bridal",
    description: "Stunning bridal choker with matching earrings and maang tikka, crafted for Kerala weddings.",
    making_charge_type: "percentage",
    making_charge_value: 11,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-8", product_id: "prod-8", image_url: "/images/hero-kerala-bridal.jpg", alt_text: "Kerala Bridal Choker Set on Burgundy Silk", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-9",
    product_code: "VJ-S-001",
    name: "Silver Ring Collection",
    name_ml: "വെള്ളി മോതിര ശേഖരം",
    slug: "silver-ring-collection",
    category_slug: "silver-jewellery",
    category_name: "Silver Jewellery",
    metal_type: "silver",
    purity: "925 Sterling",
    approx_weight_grams: 5.0,
    size_info: "Assorted Sizes",
    occasion: "Everyday & Gifting",
    description: "Pure silver rings with oxidized finish and gemstone options.",
    making_charge_type: "percentage",
    making_charge_value: 12,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-9", product_id: "prod-9", image_url: "/images/silver-collection.jpg", alt_text: "Oxidized Silver Ring Collection", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-10",
    product_code: "VJ-S-002",
    name: "Silver Chain Pendant",
    name_ml: "വെള്ളി ചെയിൻ ലോക്കറ്റ്",
    slug: "silver-chain-pendant",
    category_slug: "pendants",
    category_name: "Pendants",
    metal_type: "silver",
    purity: "925 Sterling",
    approx_weight_grams: 11.0,
    size_info: "18 inches",
    occasion: "Everyday & Traditional",
    description: "Elegant silver chain with traditional pendant design.",
    making_charge_type: "percentage",
    making_charge_value: 12,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-10", product_id: "prod-10", image_url: "/images/silver-collection.jpg", alt_text: "Silver Chain with Traditional Pendant", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-11",
    product_code: "VJ-S-003",
    name: "Silver Bangle Set",
    name_ml: "വെള്ളി വള സെറ്റ്",
    slug: "silver-bangle-set",
    category_slug: "bangles",
    category_name: "Bangles",
    metal_type: "silver",
    purity: "925 Sterling",
    approx_weight_grams: 28.0,
    size_info: "2.4 / 2.6",
    occasion: "Festive & Everyday",
    description: "Oxidized silver bangle set with ethnic design patterns.",
    making_charge_type: "percentage",
    making_charge_value: 12,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: false,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-11", product_id: "prod-11", image_url: "/images/silver-collection.jpg", alt_text: "Oxidized Silver Bangle Set", is_primary: true, display_order: 1 }],
  },
  {
    id: "prod-12",
    product_code: "VJ-S-004",
    name: "Silver Anklet Pair",
    name_ml: "വെള്ളി പാദസരം",
    slug: "silver-anklet-pair",
    category_slug: "anklets",
    category_name: "Anklets",
    metal_type: "silver",
    purity: "925 Sterling",
    approx_weight_grams: 24.0,
    size_info: "10 inches",
    occasion: "Traditional & Gifting",
    description: "Traditional silver anklets with ghungroo bells.",
    making_charge_type: "percentage",
    making_charge_value: 12,
    stone_charge: 0,
    availability_status: "in_stock",
    is_featured: true,
    is_published: true,
    price_visible: false,
    hallmark_verified: false,
    is_demo: true,
    images: [{ id: "img-12", product_id: "prod-12", image_url: "/images/silver-collection.jpg", alt_text: "Traditional Silver Anklet Pair with Ghungroo Bells", is_primary: true, display_order: 1 }],
  },
];

export interface ServiceItem {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  details: string;
  highlights: string[];
}

export const JEWELLERY_SERVICES: ServiceItem[] = [
  {
    slug: "jewellery-soldering",
    title: "Professional Jewellery Soldering",
    shortTitle: "Soldering",
    summary: "Precision soldering for broken chains, clasps, and delicate ornaments using purity-matched gold and silver.",
    details: "Our master goldsmiths perform seamless micro-soldering that preserves the strength, finish, and purity of your ornament without visible joints.",
    highlights: ["Purity-matched gold & silver solder", "Delicate chain & clasp repair", "Minimal heat impact on nearby stones"],
  },
  {
    slug: "polishing-and-buffing",
    title: "Polishing & Buffing",
    shortTitle: "Polishing & Buffing",
    summary: "Restore the warm lustre and mirror finish of cherished gold and silver heirlooms.",
    details: "Multi-stage ultrasonic cleaning, gentle buffing, and finish restoration tailored to matte, antique, or high-polish ornaments.",
    highlights: ["Ultrasonic deep cleaning", "Antique & matte finish preservation", "Safe for everyday & bridal pieces"],
  },
  {
    slug: "jewellery-restoration",
    title: "Heritage Jewellery Restoration",
    shortTitle: "Restoration",
    summary: "Careful structural and aesthetic restoration of antique family ornaments and heirlooms.",
    details: "From weakened links to worn clasps and missing filigree details, we restore heirloom pieces while respecting their original character.",
    highlights: ["Structural link reinforcement", "Clasp & hinge rebuilding", "Respectful preservation of patina"],
  },
  {
    slug: "ring-resizing",
    title: "Ring Resizing",
    shortTitle: "Ring Resizing",
    summary: "Accurate sizing up or down for gold and silver rings while maintaining pattern continuity.",
    details: "Whether resizing a wedding band or an heirloom ring, our craftsmen match purity and finish seamlessly.",
    highlights: ["Precision mandrel sizing", "Pattern-aware band adjustment", "Comfort-fit finishing"],
  },
  {
    slug: "bangle-and-bracelet-adjustments",
    title: "Bangle & Bracelet Adjustments",
    shortTitle: "Bangle & Bracelet Sizing",
    summary: "Resizing, reshaping, and clasp/screw reinforcement for bangles and bracelets.",
    details: "Oval reshaping, screw-pin replacement, and size adjustments handled in-house with careful weight accounting.",
    highlights: ["Bangle reshaping & sizing", "Screw & safety-chain fitting", "Bracelet link adjustment"],
  },
  {
    slug: "stone-setting-and-replacement",
    title: "Stone Setting & Replacement",
    shortTitle: "Stone Setting",
    summary: "Secure prong tightening, bezel resetting, and matching gemstone replacement.",
    details: "We inspect worn prongs and reset loose stones or source matched replacements after physical evaluation.",
    highlights: ["Prong & claw tightening", "Gemstone matching & replacement", "Post-setting security check"],
  },
  {
    slug: "jewellery-redesign",
    title: "Jewellery Redesign",
    shortTitle: "Jewellery Redesign",
    summary: "Transform dated or unworn gold into contemporary or traditional designs you will love wearing.",
    details: "Work directly with our craftsmen to reimagine family gold into new necklaces, bangles, or bridal sets.",
    highlights: ["Reuse your existing gold", "Traditional or modern styling", "Transparent weight & wastage accounting"],
  },
  {
    slug: "custom-jewellery-design",
    title: "Custom Jewellery Manufacturing",
    shortTitle: "Custom Design",
    summary: "Bespoke gold and silver ornaments crafted to your vision, occasion, and budget.",
    details: "From bridal chokers to personalised rings and temple malas, every custom piece is handcrafted in our Thiruvalla workshop.",
    highlights: ["One-on-one design consultation", "Reference photo interpretation", "In-house master craftsmanship"],
  },
  {
    slug: "old-gold-exchange",
    title: "Old Gold Exchange Assessment",
    shortTitle: "Old Gold Exchange",
    summary: "Transparent physical weight verification and purity evaluation for exchanging old gold.",
    details: "Bring your old gold ornaments to our showroom for physical weighing, purity testing, and an honest quotation with no obligation.",
    highlights: ["Certified scale weight check", "Transparent purity evaluation", "Direct value towards new designs"],
  },
];

export async function getBusinessSettings(): Promise<BusinessSettings> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return DEFAULT_BUSINESS_SETTINGS;
    const { data, error } = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", 1)
      .single();
    if (error || !data) return DEFAULT_BUSINESS_SETTINGS;
    return data as BusinessSettings;
  } catch {
    return DEFAULT_BUSINESS_SETTINGS;
  }
}

export async function getCalculatorSettings(): Promise<CalculatorSettings> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return DEFAULT_CALCULATOR_SETTINGS;
    const { data, error } = await supabase
      .from("calculator_settings")
      .select("*")
      .eq("id", 1)
      .single();
    if (error || !data) return DEFAULT_CALCULATOR_SETTINGS;
    return data as CalculatorSettings;
  } catch {
    return DEFAULT_CALCULATOR_SETTINGS;
  }
}

export const DEFAULT_METAL_RATE_SETTINGS: MetalRateSettings = {
  operating_mode: "auto_fetch_approval",
  automation_enabled: true,
  external_api_enabled: true,
  active_gold_provider: "ponn_in",
  active_silver_provider: null,
  abnormal_change_threshold_pct: 3,
  stale_after_hours: 24,
  consecutive_failure_alert_threshold: 3,
  notify_on_daily_rate: false,
  notify_on_intraday_change: true,
  notify_on_pending_approval: true,
  notify_on_api_failure: true,
  notify_on_abnormal_movement: true,
  notification_email: null,
  whatsapp_alert_number: null,
  last_sync_at: null,
  last_success_at: null,
  consecutive_failures: 0,
  reference_disclaimer: REFERENCE_DISCLAIMER,
};

export async function getMetalRateSettings(): Promise<MetalRateSettings> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return DEFAULT_METAL_RATE_SETTINGS;
    const { data, error } = await supabase
      .from("metal_rate_settings")
      .select("*")
      .eq("id", 1)
      .single();
    if (error || !data) return DEFAULT_METAL_RATE_SETTINGS;
    return data as MetalRateSettings;
  } catch {
    return DEFAULT_METAL_RATE_SETTINGS;
  }
}

export async function getCentralPublishedRateBundle(): Promise<CentralPublishedRateBundle> {
  const settings = await getMetalRateSettings();
  try {
    const supabase = await createServerSupabase();
    if (!supabase) {
      return getLocalPublishedBundle();
    }

    const { data: rows } = await supabase
      .from("published_metal_rates")
      .select("*");

    const list = (rows || []) as PublishedMetalRateRecord[];
    if (list.length === 0 && settings.external_api_enabled) {
      return getLocalPublishedBundle();
    }

    const findRate = (metal: "gold" | "silver", purity: string) =>
      list.find((r) => r.metal_type === metal && r.purity === purity) || null;

    const gold24k = findRate("gold", "24K");
    const gold22k = findRate("gold", "22K");
    const gold18k = findRate("gold", "18K");
    const silver999 = findRate("silver", "999");

    const primary = gold22k || gold24k || silver999;
    const latestDate = primary?.rate_date || null;
    const latestPublishedAt =
      primary?.source_updated_at || primary?.publication_timestamp || null;
    const stale = evaluateStaleRate(
      latestDate,
      latestPublishedAt,
      settings.stale_after_hours
    );

    const sources = Array.from(new Set(list.map((r) => r.source_name)));

    return {
      gold24k,
      gold22k,
      gold18k,
      silver999,
      isStale: stale.isStale,
      staleReason: stale.staleReason,
      latestDate,
      latestPublishedAt,
      sourceSummary:
        sources.length > 0 ? sources.join(" • ") : "Pending Store Publication",
      disclaimer: settings.reference_disclaimer || REFERENCE_DISCLAIMER,
      hasAnyOverride: list.some((r) => r.is_manual_override),
    };
  } catch {
    return getLocalPublishedBundle();
  }
}

export async function getApprovedRateHistory(
  days = 730
): Promise<MetalRateHistoryRecord[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return getLocalApprovedHistory(days);
    const since = new Date(Date.now() - days * 86400000)
      .toISOString()
      .split("T")[0];
    const { data, error } = await supabase
      .from("metal_rate_history")
      .select("*")
      .in("approval_status", ["approved", "auto_published", "manual_override"])
      .gte("rate_date", since)
      .order("rate_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(5000);
    if (error || !data || data.length === 0) {
      return getLocalApprovedHistory(days);
    }
    return data as MetalRateHistoryRecord[];
  } catch {
    return getLocalApprovedHistory(days);
  }
}

export async function getAdminRateModuleData() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    const localStats = await getLocalHistoryStats();
    const localHistory = await getLocalApprovedHistory(1000);
    const bundle = await getLocalPublishedBundle();
    const publishedList = [
      bundle.gold24k,
      bundle.gold22k,
      bundle.gold18k,
      bundle.silver999,
    ].filter((r): r is PublishedMetalRateRecord => Boolean(r));

    return {
      settings: localStats.settings,
      published: publishedList,
      pendingHistory: [] as MetalRateHistoryRecord[],
      recentHistory: localHistory.slice(0, 100),
      totalHistoryCount: localStats.totalRecords,
      earliestHistoryDate: localStats.earliestDate,
      latestHistoryDate: localStats.latestDate,
      syncLogs: localStats.syncLogs,
      importLogs: localStats.importLogs,
      sources: [] as Array<Record<string, unknown>>,
    };
  }

  const [
    settingsRes,
    publishedRes,
    pendingRes,
    historyRes,
    countRes,
    earliestRes,
    latestRes,
    logsRes,
    importLogsRes,
    sourcesRes,
  ] = await Promise.all([
    supabase.from("metal_rate_settings").select("*").eq("id", 1).single(),
    supabase.from("published_metal_rates").select("*"),
    supabase
      .from("metal_rate_history")
      .select("*")
      .in("approval_status", ["pending", "pending_abnormal"])
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("metal_rate_history")
      .select("*")
      .order("rate_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("metal_rate_history")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("metal_rate_history")
      .select("rate_date")
      .order("rate_date", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("metal_rate_history")
      .select("rate_date")
      .order("rate_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("metal_rate_sync_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40),
    supabase
      .from("metal_rate_import_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("metal_rate_sources")
      .select("*")
      .order("priority", { ascending: true }),
  ]);

  return {
    settings:
      (settingsRes.data as MetalRateSettings) || DEFAULT_METAL_RATE_SETTINGS,
    published: (publishedRes.data || []) as PublishedMetalRateRecord[],
    pendingHistory: (pendingRes.data || []) as MetalRateHistoryRecord[],
    recentHistory: (historyRes.data || []) as MetalRateHistoryRecord[],
    totalHistoryCount: countRes.count || (historyRes.data?.length ?? 0),
    earliestHistoryDate: earliestRes.data?.rate_date || null,
    latestHistoryDate: latestRes.data?.rate_date || null,
    syncLogs: (logsRes.data || []) as MetalRateSyncLogRecord[],
    importLogs: (importLogsRes.data || []) as import("./rates/types").HistoricalImportLogRecord[],
    sources: (sourcesRes.data || []) as Array<Record<string, unknown>>,
  };
}

export async function getLatestMetalRate(): Promise<MetalRate> {
  const bundle = await getCentralPublishedRateBundle();
  if (bundle.gold22k || bundle.gold24k || bundle.silver999) {
    return {
      id: bundle.gold22k?.id || bundle.gold24k?.id || "published",
      rate_date: bundle.latestDate || "",
      gold_24k_per_gram: bundle.gold24k?.price_per_gram || 0,
      gold_22k_per_gram: bundle.gold22k?.price_per_gram || 0,
      gold_18k_per_gram: bundle.gold18k?.price_per_gram || null,
      gold_22k_per_sovereign: bundle.gold22k?.price_per_sovereign || 0,
      silver_per_gram: bundle.silver999?.price_per_gram || 0,
      silver_per_kg: bundle.silver999?.price_per_kg || 0,
      rate_source: bundle.hasAnyOverride ? "store_manual" : "market_reference",
      notes: bundle.sourceSummary,
      is_demo: false,
      is_published: true,
      published_at: bundle.latestPublishedAt || new Date().toISOString(),
    };
  }
  return DEMO_METAL_RATE;
}

export async function getMetalRateHistory(limit = 14): Promise<MetalRate[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return [DEMO_METAL_RATE];
    const { data, error } = await supabase
      .from("metal_rates")
      .select("*")
      .eq("is_published", true)
      .order("rate_date", { ascending: false })
      .limit(limit);
    if (error || !data || data.length === 0) return [DEMO_METAL_RATE];
    return data as MetalRate[];
  } catch {
    return [DEMO_METAL_RATE];
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return DEFAULT_CATEGORIES;
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_CATEGORIES;
    return data as Category[];
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return DEFAULT_COLLECTIONS;
    const { data, error } = await supabase
      .from("collections")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_COLLECTIONS;
    return data as Collection[];
  } catch {
    return DEFAULT_COLLECTIONS;
  }
}

export async function getPublishedProducts(): Promise<Product[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return MIGRATED_PRODUCTS;
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(slug, name), product_images(*)")
      .eq("is_published", true)
      .neq("availability_status", "archived")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return MIGRATED_PRODUCTS;
    return data.map((row: Record<string, unknown>) => {
      const cat = row.categories as { slug?: string; name?: string } | null;
      const imgs = (row.product_images as Product["images"]) || [];
      return {
        ...(row as unknown as Product),
        category_slug: cat?.slug ?? null,
        category_name: cat?.name ?? null,
        images: imgs.length > 0 ? imgs : MIGRATED_PRODUCTS[0].images,
      };
    });
  } catch {
    return MIGRATED_PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getPublishedProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getPublishedReviews(): Promise<CustomerReview[]> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("customer_reviews")
      .select("*")
      .eq("is_verified", true)
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data as CustomerReview[];
  } catch {
    return [];
  }
}
