import type { Metadata, Viewport } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Jost,
  Noto_Sans_Malayalam,
} from "next/font/google";
import "./globals.css";
import {
  getBusinessSettings,
  getCategories,
  getCentralPublishedRateBundle,
  getCollections,
  getPublishedProducts,
} from "@/lib/data";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchModal } from "@/components/SearchModal";
import { WishlistDrawer } from "@/components/WishlistDrawer";
import { MobileContactBar } from "@/components/MobileContactBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-malayalam",
  display: "swap",
});

export const revalidate = 300;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#650D16",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.vyshakhjewellers.com"
  ),
  title: {
    default: "Vyshakh Jewellers | Heritage Gold & Silver Showroom in Thiruvalla, Kerala",
    template: "%s | Vyshakh Jewellers, Thiruvalla",
  },
  description:
    "Discover exquisite 22K gold, silver, and bridal jewellery crafted by master artisans in Thiruvalla, Pathanamthitta, Kerala. Custom jewellery design, repairs, restoration & old gold exchange.",
  keywords: [
    "Jewellery shop in Thiruvalla",
    "Gold jewellery Thiruvalla",
    "Goldsmith in Thiruvalla",
    "Jewellery repair Thiruvalla",
    "Silver jewellery Thiruvalla",
    "Custom gold jewellery Kerala",
    "Bridal jewellery Thiruvalla",
    "Old gold exchange Thiruvalla",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Vyshakh Jewellers — Heritage. Purity. Elegance.",
    description:
      "Traditional and contemporary gold & silver jewellery, bespoke craftsmanship, and in-house restoration at Cross Junction, Thiruvalla, Kerala.",
    url: "https://www.vyshakhjewellers.com",
    siteName: "Vyshakh Jewellers",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/vyshakh-emblem.jpg",
        width: 1200,
        height: 1200,
        alt: "Vyshakh Jewellers Official Royal Heritage Emblem",
      },
      {
        url: "/images/hero-kerala-bridal.jpg",
        width: 1200,
        height: 630,
        alt: "Vyshakh Jewellers Heritage Kerala Gold Collection",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, rateBundle, categories, collections, products] = await Promise.all([
    getBusinessSettings(),
    getCentralPublishedRateBundle(),
    getCategories(),
    getCollections(),
    getPublishedProducts(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: settings.brand_name,
    description: settings.seo_description,
    url: "https://www.vyshakhjewellers.com",
    telephone: settings.mobile,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.address_line1}, ${settings.address_line2}`,
      addressLocality: "Thiruvalla",
      addressRegion: "Kerala",
      postalCode: "689101",
      addressCountry: "IN",
    },
    openingHours: "Mo-Sa 09:00-20:00",
    image: "https://www.vyshakhjewellers.com/images/vyshakh-emblem.jpg",
  };

  const compactProducts = products.map((p) => ({
    ...p,
    description: "",
    images: p.images.slice(0, 1),
  }));

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cinzel.variable} ${jost.variable} ${notoMalayalam.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#FFF8EF] text-[#291811] pb-14 md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <StoreProvider initialProducts={compactProducts}>
          <Header
            rateBundle={rateBundle}
            settings={settings}
            categories={categories}
            collections={collections}
          />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
          <SearchModal />
          <WishlistDrawer />
          <MobileContactBar settings={settings} />
        </StoreProvider>
      </body>
    </html>
  );
}
