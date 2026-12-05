import {
  Blocks,
  BookOpen,
  Building2,
  CakeSlice,
  Candy,
  Footprints,
  Gem,
  Gift,
  LayoutGrid,
  PaintRoller,
  Pill,
  PlugZap,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sofa,
  SprayCan,
  Store,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

/** One line icon per business type, in place of emoji, so the type row reads as one set. */
const ICONS: Record<string, LucideIcon> = {
  all: LayoutGrid,
  gift: Gift,
  kirana: ShoppingBasket,
  clothing: Shirt,
  footwear: Footprints,
  jewellery: Gem,
  electronics: Tv,
  mobile: Smartphone,
  electrical: PlugZap,
  hardware: PaintRoller,
  medical: Pill,
  stationery: BookOpen,
  sweets: Candy,
  bakery: CakeSlice,
  restaurant: UtensilsCrossed,
  cosmetics: SprayCan,
  furniture: Sofa,
  toys: Blocks,
  property: Building2,
  laundry: WashingMachine,
};

export function BusinessTypeIcon({ type, className }: { type: string; className?: string }) {
  const Icon = ICONS[type] ?? Store;
  return <Icon aria-hidden="true" className={className} strokeWidth={1.6} />;
}
