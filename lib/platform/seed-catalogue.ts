import { brands } from "@/data/brands";
import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { invalidateCatalog } from "@/lib/platform/catalog-data";
import {
  isMysqlConfigured,
  mysqlCreateCatalogProduct,
  mysqlEnsureCategory,
  mysqlFindCatalogProductByName,
  mysqlGetCatalogProductBySlug,
  mysqlIsLocalCatalogReady,
} from "@/lib/platform/mysql";

let pending: Promise<void> | null = null;

/** Insert seed products that are missing from MySQL. Does not overwrite existing rows. */
export function seedMicrovisionCatalogue(): Promise<void> {
  if (!isMysqlConfigured()) return Promise.resolve();
  if (!pending) pending = seedCatalogue().catch((error) => {
    pending = null;
    throw error;
  });
  return pending;
}

function seedFields(product: (typeof products)[number]) {
  const category = categories.find((item) => item.id === product.categoryId);
  const brand = brands.find((item) => item.id === product.brandId);
  return {
    name: product.name,
    slug: product.slug,
    description: product.shortDescription,
    details: product.longDescription,
    categoryId: category?.slug || product.categoryId,
    categoryName: category?.name || product.categoryId,
    manufacturer: brand?.name,
    price: product.price,
    inStock: product.stockStatus === "in_stock" || product.stockStatus === "limited",
    featured: Boolean(product.featured),
  };
}

async function insertSeedProduct(product: (typeof products)[number]) {
  const fields = seedFields(product);
  const category = await mysqlEnsureCategory({ name: fields.categoryName, slug: fields.categoryId });
  await mysqlCreateCatalogProduct({
    ...fields,
    categoryId: category.slug,
    categoryName: category.name,
  });
}

async function seedCatalogue() {
  const ready = await mysqlIsLocalCatalogReady().catch(() => true);
  if (!ready) {
    for (const product of products) await insertSeedProduct(product);
  } else {
    let added = 0;
    for (const product of products) {
      const existing =
        (await mysqlGetCatalogProductBySlug(product.slug).catch(() => null)) ||
        (await mysqlFindCatalogProductByName(product.name).catch(() => null));
      if (existing) continue;
      await insertSeedProduct(product);
      added += 1;
    }
    if (!added) return;
  }
  await invalidateCatalog().catch(() => undefined);
}
