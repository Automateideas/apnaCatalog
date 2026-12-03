import type { ItemDetail } from "@/lib/item-options";

/*
  Short facts about an item, for every business except property dealers (those use the
  property fields in lib/property). Stored in the item's `details`, so no new column:
    - Food: "Veg", "Non-veg" or "Egg", for restaurants, bakeries and sweet shops. Shown as the
      green or red mark that Indian food packs and menus use.
    - Highlight 1–4: a few words each, shown as chips: "8 GB RAM", "Pure silk", "500 g".
*/

export const FOOD_TYPES = ["Veg", "Non-veg", "Egg"] as const;
export type FoodType = (typeof FOOD_TYPES)[number];

export const FOOD_LABEL = "Food";
export const MAX_HIGHLIGHTS = 4;
export const HIGHLIGHT_LABELS = Array.from({ length: MAX_HIGHLIGHTS }, (_, i) => `Highlight ${i + 1}`);

/** Businesses that sell food, so their items can carry the veg / non-veg mark. */
export function isFoodBusiness(businessType: string): boolean {
  return businessType === "restaurant" || businessType === "bakery" || businessType === "sweets";
}

/** The facts a save may keep: a known food type (food businesses only) and short highlights. */
export function cleanItemFacts(details: ItemDetail[], businessType: string): ItemDetail[] {
  const out: ItemDetail[] = [];
  const food = details.find((d) => d.label === FOOD_LABEL)?.value;
  if (isFoodBusiness(businessType) && FOOD_TYPES.includes(food as FoodType)) out.push({ label: FOOD_LABEL, value: food! });
  for (const label of HIGHLIGHT_LABELS) {
    const value = details.find((d) => d.label === label)?.value.trim().slice(0, 30);
    if (value) out.push({ label, value });
  }
  return out;
}

export function foodOf(details: ItemDetail[]): FoodType | null {
  const value = details.find((d) => d.label === FOOD_LABEL)?.value;
  return FOOD_TYPES.includes(value as FoodType) ? (value as FoodType) : null;
}

export function highlightsOf(details: ItemDetail[]): string[] {
  return HIGHLIGHT_LABELS.map((label) => details.find((d) => d.label === label)?.value ?? "").filter(Boolean);
}
