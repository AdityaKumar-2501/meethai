import { notFound } from "next/navigation";
import { getStoreRepository } from "@/lib/repositories";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getStoreRepository();
  const [site, product, allProducts] = await Promise.all([
    repo.getSiteConfig(),
    repo.getProductBySlug(slug),
    repo.listProducts({ includeInactive: false }),
  ]);

  if (!product || !product.active) {
    notFound();
  }

  const related = allProducts.filter((p) => p.id !== product.id);

  return (
    <ProductDetailClient site={site} product={product} related={related} />
  );
}
