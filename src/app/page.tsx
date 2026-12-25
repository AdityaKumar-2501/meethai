import { getStoreRepository } from "@/lib/repositories";
import { HomeClient } from "@/components/store/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const repo = getStoreRepository();
  const [site, categories, products] = await Promise.all([
    repo.getSiteConfig(),
    repo.listCategories(),
    repo.listProducts({ includeInactive: false }),
  ]);

  const bestsellers = products.filter((p) => p.bestseller);
  const displayBestsellers = bestsellers.length > 0 ? bestsellers : products;

  return (
    <HomeClient
      site={site}
      categories={categories}
      bestsellers={displayBestsellers}
    />
  );
}
