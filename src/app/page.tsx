import React from "react";
import {
  getBusinessSettings,
  getCategories,
  getCentralPublishedRateBundle,
  getCollections,
  getPublishedProducts,
  getPublishedReviews,
} from "@/lib/data";
import { HomeSections } from "@/components/HomeSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, rateBundle, categories, collections, products, reviews] =
    await Promise.all([
      getBusinessSettings(),
      getCentralPublishedRateBundle(),
      getCategories(),
      getCollections(),
      getPublishedProducts(),
      getPublishedReviews(),
    ]);

  const featuredProducts = products.filter((p) => p.is_featured);

  return (
    <HomeSections
      settings={settings}
      rateBundle={rateBundle}
      categories={categories}
      collections={collections}
      featuredProducts={featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4)}
      reviews={reviews}
    />
  );
}
