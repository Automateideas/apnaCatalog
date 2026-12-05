import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, items } from "@/db/schema";
import { requireShopAccess } from "@/lib/auth";
import { itemLimitOf, planOf } from "@/lib/catalog-config";
import { ItemsManager } from "./ItemsManager";

export default async function ItemsPage() {
  const { shop } = await requireShopAccess();

  const [cats, rows] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name, parentId: categories.parentId })
      .from(categories)
      .where(eq(categories.shopId, shop.id))
      .orderBy(asc(categories.sort), asc(categories.createdAt)),
    db
      .select({
        id: items.id,
        name: items.name,
        description: items.description,
        price: items.price,
        mrp: items.mrp,
        maxPrice: items.maxPrice,
        options: items.options,
        listing: items.listing,
        details: items.details,
        unit: items.unit,
        imageUrl: items.imageUrl,
        imageUrls: items.imageUrls,
        inStock: items.inStock,
        salePrice: items.salePrice,
        clearancePrice: items.clearancePrice,
        videoUrl: items.videoUrl,
        createdAt: items.createdAt,
        categoryId: items.categoryId,
      })
      .from(items)
      .where(eq(items.shopId, shop.id))
      .orderBy(desc(items.createdAt)),
  ]);

  return (
    <ItemsManager
      items={rows}
      categories={cats}
      itemLimit={itemLimitOf(shop)}
      bonusItems={itemLimitOf(shop) === null ? 0 : shop.bonusItems}
      photoLimit={planOf(shop).photos}
      planName={planOf(shop).name}
      businessType={shop.businessType}
    />
  );
}
