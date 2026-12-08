import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireShopAccess } from "@/lib/auth";
import { FREE_ORDER_HISTORY, isPaid } from "@/lib/catalog-config";
import { IconBadge } from "@/components/Icon";
import { PushToggle } from "@/components/PushToggle";
import { Card } from "@/components/ui/card";
import { OrdersList } from "./OrdersList";

export default async function OrdersPage() {
  const { shop, role } = await requireShopAccess();
  const staff = role === "staff";
  const paid = isPaid(shop);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(eq(orders.shopId, shop.id))
      .orderBy(desc(orders.createdAt))
      .limit(paid ? 300 : FREE_ORDER_HISTORY),
    db.select({ total: count() }).from(orders).where(eq(orders.shopId, shop.id)),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Orders</h1>
        <p className="text-sm text-slate-500">
          Orders customers sent you on WhatsApp from your catalog. {total} in total.
        </p>
      </div>

      {/* Employees cannot open the dashboard home, where the owner turns notifications on. */}
      {staff && <PushToggle ordersOnly />}

      {rows.length === 0 ? (
        <Card className="px-6 py-12 text-center">
          <IconBadge name="receipt" />
          <p className="mt-3 font-semibold text-slate-900">No orders yet</p>
          <p className="mt-1 text-sm text-slate-600">
            Share your catalog link. When a customer sends an order, it shows up here too.
          </p>
        </Card>
      ) : (
        <OrdersList
          orders={rows}
          message={{
            shopName: shop.name,
            defaultHeader: shop.orderMsgHeader,
            defaultFooter: shop.orderMsgFooter,
            canSaveDefault: !staff,
          }}
        />
      )}

      {!paid && total > FREE_ORDER_HISTORY && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          The free plan shows your last {FREE_ORDER_HISTORY} orders.{" "}
          {staff ? (
            <>Ask the owner to upgrade to see all {total}.</>
          ) : (
            <Link href="/dashboard/plan" className="font-semibold underline">
              Upgrade to see all {total}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
