# Vyshakh Jewellers — Digital Showroom

A production-ready, Royal Heritage Luxury digital jewellery showroom for **Vyshakh Jewellers** (Puthenparakkal Building, M C Road, Cross Junction, Thiruvalla, Pathanamthitta, Kerala – 689101, India).

---

## 1. Architecture & Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Recharts.
- **Backend & Database**: Next.js Route Handlers, Supabase PostgreSQL, Supabase Auth, Row-Level Security (RLS), Zod server-side validation, IP rate limiting.
- **Typography & Palette**: `Cormorant Garamond`, `Cinzel`, `Jost`, `Noto Sans Malayalam` with Royal Burgundy (`#650D16`), Deep Maroon (`#38090D`), Champagne Beige (`#F2DDC3`), Royal Gold (`#D4AF37`), Antique Gold (`#A67C32`), Warm Ivory (`#FFF8EF`), and Espresso Brown (`#291811`).
- **Bilingual Support**: English & Malayalam (`EN / മലയാളം`) switcher with persistent local preference.

---

## 2. Setup Instructions
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase project URL, anon key, service role key, and `CRON_SECRET`.
3. **Run database migrations & seed**:
   - Open your Supabase SQL Editor and run `supabase/migrations/001_initial_schema.sql`.
   - Run `supabase/migrations/002_automated_metal_rates.sql` for the automated metal rate tables (`metal_rate_sources`, `metal_rate_settings`, `metal_rate_history`, `published_metal_rates`, `metal_rate_sync_logs`).
   - Run `supabase/seed.sql` to populate the 11 categories, 6 signature collections, and 12 migrated products (flagged `is_demo = TRUE`).
   - Create an admin user in Supabase Authentication, then insert their UUID into `public.admin_profiles` with `role = 'owner'` and `is_active = TRUE`.
4. **Deploy Supabase Edge Function & Cron (Automated 15-min IST Fetch)**:
   - Deploy `supabase/functions/sync-metal-rates/index.ts`:
     ```bash
     supabase functions deploy sync-metal-rates
     supabase secrets set CRON_SECRET=your-secret
     ```
   - Run `supabase/migrations/003_cron_schedule.sql` (after enabling `pg_cron` and `pg_net` in Supabase) to schedule automatic fetching every 15 minutes between 8:00 AM and 9:00 PM IST.
5. **Run unit tests & start local development**:
   ```bash
   node --test tests/metal-rates.test.ts
   npm run dev
   ```

---

## 3. Deployment Instructions (Vercel)
1. Push the repository to GitHub/GitLab and import it into Vercel.
2. Add all variables from `.env.example` to Vercel Project Environment Variables.
3. Attach custom domain `www.vyshakhjewellers.com` (and apex `vyshakhjewellers.com`) while preserving existing MX / email DNS records for `info@vyshakhjewellers.com`.
4. Permanent `301` redirects are preconfigured in `next.config.ts`:
   - `/index.html` → `/`
   - `/collections.html` → `/collections`
   - `/services.html` → `/services`
   - `/about.html` → `/heritage`
   - `/contact.html` → `/contact`

---

## 4. Administrator Usage Guide
Visit `/admin/login` and sign in with your `admin_profiles` account:
- **Overview**: Monitor published products, new enquiries, pending showroom visits, active repairs, and current 22K rate.
- **Products**: Add, publish, or update jewellery pieces, weights, purities, and price visibility.
- **Rates & Calc**: Publish official store 24K/22K/18K gold and silver rates (automatically replaces the demonstration reference rate) and configure GST/making defaults.
- **Enquiries & Appointments**: Track customer product/service/custom-design requests, update status, and export CSV records.
- **Repairs**: Generate unique `VJ-REP-...` job references and update repair stages (automatically logged in `repair_status_history`).
- **Website Settings**: Confirm Sunday opening hours, 30+ years experience claim, certification claims, free assessment offer, phone numbers, and SEO metadata without touching code.

---

## 5. Testing Checklist
- **Typecheck & Build**: Run `npm run typecheck` and `npm run build`.
- **Navigation & i18n**: Test desktop mega menu, mobile drawer, Search modal, Wishlist drawer (without login), and `EN / മലയാളം` toggle.
- **Catalogue & Product Detail**: Test metal/category/purity/weight filters, image zoom, product-specific WhatsApp link, and enquiry submission.
- **Services & Repair Tracking**: Test service booking with optional photo upload, and verify `/repair-tracking` rejects mismatched phone digits.
- **Rates & Calculator**: Verify rate display, Recharts trend chart, and configurable GST calculations.
- **Admin Security**: Verify `/admin` redirects unauthenticated users to `/admin/login` and `/api/admin/action` returns `401` without a valid session.

---

## 6. Legacy Website Migration Checklist
- [x] Preserved official address, landline (`+91 469 2604236`), mobile (`+91 6238907889`), email (`info@vyshakhjewellers.com`), and social links.
- [x] Migrated all 12 products (8 gold, 4 silver) from `legacy/collections.html` into `supabase/seed.sql` and `src/lib/data.ts`.
- [x] Preserved 4-step repair process (`Consultation`, `Estimation`, `Craftsmanship`, `Quality Inspection`).
- [x] Archived original static files in `legacy/` and migrated `images/` to `public/images/`.
- [x] Configured permanent 301 redirects for all 5 legacy `.html` routes.
- [ ] Owner action: Confirm Sunday opening hours, 30+ years claim, BIS certification details, and publish live store metal rates in `/admin`.
