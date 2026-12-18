import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getBusinessSettings,
  getCentralPublishedRateBundle,
  getProductBySlug,
  getPublishedProducts,
} from "@/lib/data";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Ornament Not Found" };
  }
  return {
    title: `${product.name} (${product.purity})`,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} | Vyshakh Jewellers, Thiruvalla`,
      description: product.description,
      images: product.images[0]?.image_url ? [product.images[0].image_url] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, rateBundle, settings] = await Promise.all([
    getProductBySlug(slug),
    getPublishedProducts(),
    getCentralPublishedRateBundle(),
    getBusinessSettings(),
  ]);

  if (!product) notFound();

  const related = allProducts
    .filter((p) => p.id !== product.id && p.metal_type === product.metal_type)
    .slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.product_code,
    description: product.description,
    brand: { "@type": "Brand", name: "Vyshakh Jewellers" },
    material: `${product.purity} ${product.metal_type}`,
    image: product.images[0]?.image_url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        related={related}
        rateBundle={rateBundle}
        whatsappNumber={settings.whatsapp_number}
      />
    </>
  );
}
