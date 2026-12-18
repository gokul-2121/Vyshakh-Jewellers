import type { MetadataRoute } from "next";
import { getPublishedProducts } from "@/lib/data";
import { JEWELLERY_SERVICES } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.vyshakhjewellers.com";

  const staticRoutes = [
    "",
    "/collections",
    "/bridal",
    "/services",
    "/gold-rates",
    "/calculator",
    "/repair-tracking",
    "/custom-design",
    "/old-gold-exchange",
    "/heritage",
    "/contact",
    "/privacy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const products = await getPublishedProducts();
  const productRoutes = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const serviceRoutes = JEWELLERY_SERVICES.map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...serviceRoutes];
}
