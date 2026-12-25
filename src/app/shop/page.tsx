import { getStoreRepository } from "@/lib/repositories";
import { ShopClient } from "@/components/store/ShopClient";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const repo = getStoreRepository();
  const [site, categories, products] = await Promise.all([
    repo.getSiteConfig(),
    repo.listCategories(),
    repo.listProducts({ includeInactive: false }),
  ]);

  return (
    <ShopClient
      site={site}
      categories={categories}
      products={products}
      initialCategory={params.category ?? "all"}
    />
  );
}
