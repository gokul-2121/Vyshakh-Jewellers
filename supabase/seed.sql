-- ============================================================================
-- VYSHAKH JEWELLERS - Initial Seed Data
-- Note: Demonstration records are clearly marked with is_demo = TRUE.
-- Unverified claims (e.g., Sunday hours, 30+ years, certifications) default to
-- unconfirmed until verified by the store owner in the Admin Dashboard.
-- ============================================================================

INSERT INTO public.business_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.calculator_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Categories
INSERT INTO public.categories (name, name_ml, slug, description, metal_focus, display_order) VALUES
  ('Gold Rings', 'സ്വർണ്ണ മോതിരങ്ങൾ', 'gold-rings', 'Classic gold rings and wedding bands crafted in 22K gold.', 'gold', 1),
  ('Chains', 'മാലകൾ & ചെയിനുകൾ', 'chains', 'Everyday and statement gold chains in traditional and modern links.', 'gold', 2),
  ('Necklaces & Mala', 'നെക്ലേസുകൾ & മാലകൾ', 'necklaces-mala', 'Traditional Kerala malas, temple necklaces, and heirloom chokers.', 'gold', 3),
  ('Bracelets', 'ബ്രേസ്‌ലെറ്റുകൾ', 'bracelets', 'Diamond-cut and heritage gold bracelets.', 'gold', 4),
  ('Bangles', 'വളകൾ', 'bangles', 'Handcrafted gold and silver bangle sets.', 'both', 5),
  ('Anklets', 'പാദസരങ്ങൾ', 'anklets', 'Traditional gold and silver anklets with ghungroo bells.', 'both', 6),
  ('Silver Jewellery', 'വെള്ളി ആഭരണങ്ങൾ', 'silver-jewellery', 'Pure silver rings, chains, pendants, bangles, and anklets.', 'silver', 7),
  ('Bridal Jewellery', 'വിവാഹ ആഭരണങ്ങൾ', 'bridal-jewellery', 'Curated Kerala bridal ensembles and ceremonial gold sets.', 'gold', 8),
  ('Pendants', 'ലോക്കറ്റുകൾ', 'pendants', 'Traditional and contemporary gold and silver pendants.', 'both', 9),
  ('Earrings', 'കമ്മലുകൾ', 'earrings', 'Jhumkas, studs, and bridal ear ornaments.', 'gold', 10),
  ('Men''s Jewellery', 'പുരുഷന്മാരുടെ ആഭരണങ്ങൾ', 'mens-jewellery', 'Classic men''s chains, rings, and bracelets.', 'gold', 11)
ON CONFLICT (slug) DO NOTHING;

-- Signature Collections
INSERT INTO public.collections (name, name_ml, slug, subtitle, description, is_featured, display_order) VALUES
  ('The Royal Heritage Collection', 'രാജകീയ പാരമ്പര്യ ശേഖരം', 'royal-heritage', 'Heirloom Kerala Craftsmanship', 'Timeless 22K gold ornaments inspired by traditional Travancore artistry.', TRUE, 1),
  ('Treasures of Kerala', 'കേരളത്തിന്റെ നിധികൾ', 'treasures-of-kerala', 'Temple & Kasu Mala Classics', 'Authentic Kerala malas, temple motifs, and ceremonial gold.', TRUE, 2),
  ('The Bridal Collection', 'വിവാഹ ശേഖരം', 'bridal-collection', 'For a Moment That Lasts Forever', 'Bespoke bridal chokers, layered malas, and matching bangles.', TRUE, 3),
  ('Everyday Elegance', 'നിത്യഭംഗി', 'everyday-elegance', 'Lightweight Contemporary Gold', 'Refined chains, rings, and bracelets designed for daily grace.', TRUE, 4),
  ('Timeless Gold', 'ശാശ്വത സ്വർണ്ണം', 'timeless-gold', '22K Classics', 'Signature gold rings, wedding bands, and diamond-cut bracelets.', TRUE, 5),
  ('The Silver Edit', 'സിൽവർ എഡിറ്റ്', 'silver-edit', 'Pure Sterling & Oxidised Silver', 'Artisanal silver rings, pendants, bangles, and ghungroo anklets.', TRUE, 6)
ON CONFLICT (slug) DO NOTHING;

-- Migrated Products from Existing Website (12 items: 8 Gold + 4 Silver)
-- Marked is_demo = TRUE & price_visible = FALSE until owner confirms inventory & weights
INSERT INTO public.products (product_code, name, name_ml, slug, category_id, metal_type, purity, approx_weight_grams, description, availability_status, is_featured, is_published, price_visible, is_demo)
VALUES
  ('VJ-G-001', 'Classic Gold Ring', 'ക്ലാസിക് സ്വർണ്ണ മോതിരം', 'classic-gold-ring', (SELECT id FROM public.categories WHERE slug='gold-rings'), 'gold', '22K (916)', 4.500, '22 Karat pure gold ring with intricate traditional design.', 'in_stock', TRUE, TRUE, FALSE, TRUE),
  ('VJ-G-002', 'Designer Wedding Band', 'ഡിസൈനർ വെഡ്ഡിംഗ് ബാൻഡ്', 'designer-wedding-band', (SELECT id FROM public.categories WHERE slug='gold-rings'), 'gold', '22K (916)', 6.000, 'Elegant wedding band with diamond-cut finish.', 'in_stock', TRUE, TRUE, FALSE, TRUE),
  ('VJ-G-003', 'Traditional Mala', 'പരമ്പരാഗത മാല', 'traditional-mala', (SELECT id FROM public.categories WHERE slug='necklaces-mala'), 'gold', '22K (916)', 32.000, 'Authentic Kerala style gold mala with temple motifs.', 'in_stock', TRUE, TRUE, FALSE, TRUE),
  ('VJ-G-004', 'Modern Chain Necklace', 'മോഡേൺ ചെയിൻ നെക്ലേസ്', 'modern-chain-necklace', (SELECT id FROM public.categories WHERE slug='chains'), 'gold', '22K (916)', 14.000, 'Contemporary design gold chain for everyday elegance.', 'in_stock', FALSE, TRUE, FALSE, TRUE),
  ('VJ-G-005', 'Gold Bangle Set', 'സ്വർണ്ണ വള സെറ്റ്', 'gold-bangle-set', (SELECT id FROM public.categories WHERE slug='bangles'), 'gold', '22K (916)', 36.000, 'Set of 4 matching gold bangles with delicate patterns.', 'in_stock', TRUE, TRUE, FALSE, TRUE),
  ('VJ-G-006', 'Diamond-Cut Bracelet', 'ഡയമണ്ട് കട്ട് ബ്രേസ്‌ലെറ്റ്', 'diamond-cut-bracelet', (SELECT id FROM public.categories WHERE slug='bracelets'), 'gold', '22K (916)', 12.000, 'Exquisite bracelet with sparkling diamond-cut finish.', 'in_stock', FALSE, TRUE, FALSE, TRUE),
  ('VJ-G-007', 'Gold Anklet Pair', 'സ്വർണ്ണ പാദസരം', 'gold-anklet-pair', (SELECT id FROM public.categories WHERE slug='anklets'), 'gold', '22K (916)', 18.000, 'Traditional gold anklets with bell charms and intricate work.', 'made_to_order', FALSE, TRUE, FALSE, TRUE),
  ('VJ-G-008', 'Bridal Choker Set', 'ബ്രൈഡൽ ചോക്കർ സെറ്റ്', 'bridal-choker-set', (SELECT id FROM public.categories WHERE slug='bridal-jewellery'), 'gold', '22K (916)', 48.000, 'Stunning bridal choker with matching earrings and maang tikka.', 'in_stock', TRUE, TRUE, FALSE, TRUE),
  ('VJ-S-001', 'Silver Ring Collection', 'വെള്ളി മോതിര ശേഖരം', 'silver-ring-collection', (SELECT id FROM public.categories WHERE slug='silver-jewellery'), 'silver', '925 Sterling', 5.000, 'Pure silver rings with oxidized finish and gemstone options.', 'in_stock', FALSE, TRUE, FALSE, TRUE),
  ('VJ-S-002', 'Silver Chain Pendant', 'വെള്ളി ചെയിൻ ലോക്കറ്റ്', 'silver-chain-pendant', (SELECT id FROM public.categories WHERE slug='pendants'), 'silver', '925 Sterling', 11.000, 'Elegant silver chain with traditional pendant design.', 'in_stock', FALSE, TRUE, FALSE, TRUE),
  ('VJ-S-003', 'Silver Bangle Set', 'വെള്ളി വള സെറ്റ്', 'silver-bangle-set', (SELECT id FROM public.categories WHERE slug='bangles'), 'silver', '925 Sterling', 28.000, 'Oxidized silver bangle set with ethnic design patterns.', 'in_stock', FALSE, TRUE, FALSE, TRUE),
  ('VJ-S-004', 'Silver Anklet Pair', 'വെള്ളി പാദസരം', 'silver-anklet-pair', (SELECT id FROM public.categories WHERE slug='anklets'), 'silver', '925 Sterling', 24.000, 'Traditional silver anklets with ghungroo bells.', 'in_stock', TRUE, TRUE, FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Demonstration Metal Rate (clearly marked is_demo = TRUE so owner replaces with actual store rates)
INSERT INTO public.metal_rates (rate_date, gold_24k_per_gram, gold_22k_per_gram, gold_18k_per_gram, silver_per_gram, silver_per_kg, rate_source, notes, is_demo, is_published)
VALUES
  (CURRENT_DATE, 8450.00, 7745.00, 6340.00, 98.00, 98000.00, 'market_reference', 'Demonstration reference rate — pending store owner publication.', TRUE, TRUE);
