import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { shopMembers } from "@/db/schema";
import { removeStaff } from "@/app/actions/team";
import { requireShop } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { ActionButton } from "@/components/ActionButton";
import { Card } from "@/components/ui/card";
import { AddStaffForm } from "./AddStaffForm";

export default async function TeamPage() {
  const { shop } = await requireShop();
  const members = await db
    .select({ id: shopMembers.id, email: shopMembers.email, createdAt: shopMembers.createdAt })
    .from(shopMembers)
    .where(eq(shopMembers.shopId, shop.id))
    .orderBy(asc(shopMembers.createdAt));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Team</h1>
        <p className="text-sm text-slate-500">
          Let employees add items and handle orders with their own Gmail. They cannot see or change
          your plan, business details, theme, reviews or team.
        </p>
      </div>

      <Card className="p-4 sm:p-5">
        <h2 className="font-semibold text-slate-900">Add an employee</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter their Gmail. They open the dashboard and log in with that Google account.
        </p>
        <AddStaffForm />
      </Card>

      <Card className="p-0">
        {members.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">No employees yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{m.email}</p>
                  <p className="text-xs text-slate-500">Items and orders · added {formatDate(m.createdAt)}</p>
                </div>
                <ActionButton
                  action={removeStaff.bind(null, m.id)}
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-red-600"
                  confirm={`Remove ${m.email}? They lose access at once.`}
                  destructive
                >
                  Remove
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
