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
    summary:
      "Precision soldering for broken chains, clasps, and delicate ornaments using purity-matched gold and silver.",
    details:
      "Our master goldsmiths perform seamless micro-soldering that preserves the strength, finish, and purity of your ornament without visible joints.",
    highlights: [
      "Purity-matched gold & silver solder",
      "Delicate chain & clasp repair",
      "Minimal heat impact on nearby stones",
    ],
  },
  {
    slug: "polishing-and-buffing",
    title: "Polishing & Buffing",
    shortTitle: "Polishing & Buffing",
    summary:
      "Restore the warm lustre and mirror finish of cherished gold and silver heirlooms.",
    details:
      "Multi-stage ultrasonic cleaning, gentle buffing, and finish restoration tailored to matte, antique, or high-polish ornaments.",
    highlights: [
      "Ultrasonic deep cleaning",
      "Antique & matte finish preservation",
      "Safe for everyday & bridal pieces",
    ],
  },
  {
    slug: "jewellery-restoration",
    title: "Heritage Jewellery Restoration",
    shortTitle: "Restoration",
    summary:
      "Careful structural and aesthetic restoration of antique family ornaments and heirlooms.",
    details:
      "From weakened links to worn clasps and missing filigree details, we restore heirloom pieces while respecting their original character.",
    highlights: [
      "Structural link reinforcement",
      "Clasp & hinge rebuilding",
      "Respectful preservation of patina",
    ],
  },
  {
    slug: "ring-resizing",
    title: "Ring Resizing",
    shortTitle: "Ring Resizing",
    summary:
      "Accurate sizing up or down for gold and silver rings while maintaining pattern continuity.",
    details:
      "Whether resizing a wedding band or an heirloom ring, our craftsmen match purity and finish seamlessly.",
    highlights: [
      "Precision mandrel sizing",
      "Pattern-aware band adjustment",
      "Comfort-fit finishing",
    ],
  },
  {
    slug: "bangle-and-bracelet-adjustments",
    title: "Bangle & Bracelet Adjustments",
    shortTitle: "Bangle & Bracelet Sizing",
    summary:
      "Resizing, reshaping, and clasp/screw reinforcement for bangles and bracelets.",
    details:
      "Oval reshaping, screw-pin replacement, and size adjustments handled in-house with careful weight accounting.",
    highlights: [
      "Bangle reshaping & sizing",
      "Screw & safety-chain fitting",
      "Bracelet link adjustment",
    ],
  },
  {
    slug: "stone-setting-and-replacement",
    title: "Stone Setting & Replacement",
    shortTitle: "Stone Setting",
    summary:
      "Secure prong tightening, bezel resetting, and matching gemstone replacement.",
    details:
      "We inspect worn prongs and reset loose stones or source matched replacements after physical evaluation.",
    highlights: [
      "Prong & claw tightening",
      "Gemstone matching & replacement",
      "Post-setting security check",
    ],
  },
  {
    slug: "jewellery-redesign",
    title: "Jewellery Redesign",
    shortTitle: "Jewellery Redesign",
    summary:
      "Transform dated or unworn gold into contemporary or traditional designs you will love wearing.",
    details:
      "Work directly with our craftsmen to reimagine family gold into new necklaces, bangles, or bridal sets.",
    highlights: [
      "Reuse your existing gold",
      "Traditional or modern styling",
      "Transparent weight & wastage accounting",
    ],
  },
  {
    slug: "custom-jewellery-design",
    title: "Custom Jewellery Manufacturing",
    shortTitle: "Custom Design",
    summary:
      "Bespoke gold and silver ornaments crafted to your vision, occasion, and budget.",
    details:
      "From bridal chokers to personalised rings and temple malas, every custom piece is handcrafted in our Thiruvalla workshop.",
    highlights: [
      "One-on-one design consultation",
      "Reference photo interpretation",
      "In-house master craftsmanship",
    ],
  },
  {
    slug: "old-gold-exchange",
    title: "Old Gold Exchange Assessment",
    shortTitle: "Old Gold Exchange",
    summary:
      "Transparent physical weight verification and purity evaluation for exchanging old gold.",
    details:
      "Bring your old gold ornaments to our showroom for physical weighing, purity testing, and an honest quotation with no obligation.",
    highlights: [
      "Certified scale weight check",
      "Transparent purity evaluation",
      "Direct value towards new designs",
    ],
  },
];
