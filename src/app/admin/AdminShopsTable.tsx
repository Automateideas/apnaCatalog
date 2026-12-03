"use client";

import { useState } from "react";
import Link from "next/link";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
import {
  adminSetShopHidden,
  adminSetShopPlan,
  adminSetShopTier,
} from "@/app/actions/admin";
import { ActionButton } from "@/components/ActionButton";
import { LoginEmailButton } from "./LoginEmailButton";
import { PlanDateButton } from "./PlanDateButton";
import { BonusItemsButton } from "./BonusItemsButton";
import { DeleteShopButton } from "./DeleteShopButton";
import {
  getBusinessType,
  INVITE_REWARD_ITEMS,
  isPaid,
  PAID_PLAN_IDS,
  planOf,
  PLANS,
} from "@/lib/catalog-config";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type AdminShopRow = {
  id: string;
  slug: string;
  name: string;
  businessType: string;
  city: string;
  ownerEmail: string | null;
  pendingOwnerEmail: string | null;
  whatsapp: string;
  itemCount: number;
  plan: string;
  planExpiresAt: string | null;
  isHidden: boolean;
  createdAt: string;
  inviterSlug: string | null;
  inviteRewardedAt: string | null;
  /** When this shop's inviter got its bonus items for it. */
  inviteItemsGivenAt: string | null;
  /** Items this shop earned by inviting sellers. */
  bonusItems: number;
  /** Sellers who joined through this shop's invite link. */
  invitedCount: number;
};

function dateInIndia(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    date,
  );
}

function SortableHeader({
  column,
  children,
}: {
  column: {
    toggleSorting: (desc?: boolean) => void;
    getIsSorted: () => false | "asc" | "desc";
  };
  children: React.ReactNode;
}) {
  const sorted = column.getIsSorted();
  return (
    <button
      type="button"
      className="flex items-center gap-1 font-medium hover:text-slate-900"
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {children}
      <ArrowUpDown
        className={`size-3.5 ${sorted ? "text-brand" : "text-slate-400"}`}
      />
    </button>
  );
}

const columns: ColumnDef<AdminShopRow>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <SortableHeader column={column}>Business</SortableHeader>
    ),
    cell: ({ row }) => {
      const shop = row.original;
      return (
        <div className="min-w-45 space-y-1">
          <p className="flex items-center gap-2">
            <Link
              href={`/${shop.slug}`}
              target="_blank"
              className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand hover:decoration-brand"
            >
              {shop.name}
            </Link>
            {shop.isHidden && <span className="text-xs font-medium text-red-700">Hidden</span>}
          </p>
          <p className="text-xs text-slate-500">
            /{shop.slug} · {getBusinessType(shop.businessType).name} · {shop.city}
          </p>
          {shop.inviterSlug && (
            <p className="text-xs text-slate-500">
              Invited by /{shop.inviterSlug} ·{" "}
              {shop.inviteItemsGivenAt
                ? `+${INVITE_REWARD_ITEMS} items given ${formatDate(new Date(shop.inviteItemsGivenAt))}`
                : "+items when this business is real"}{" "}
              ·{" "}
              {shop.inviteRewardedAt
                ? `free month given ${formatDate(new Date(shop.inviteRewardedAt))}`
                : "free month on first paid plan"}
            </p>
          )}
          {(shop.invitedCount > 0 || shop.bonusItems > 0) && (
            <p className="text-xs text-slate-700 tabular-nums">
              Invited {shop.invitedCount} seller{shop.invitedCount === 1 ? "" : "s"} · {shop.bonusItems} bonus items
            </p>
          )}
        </div>
      );
    },
    filterFn: (row, _columnId, filterValue: string) => {
      const shop = row.original;
      const q = filterValue.toLowerCase();
      return (
        shop.name.toLowerCase().includes(q) ||
        shop.slug.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        (shop.ownerEmail ?? "").toLowerCase().includes(q) ||
        shop.whatsapp.includes(q)
      );
    },
  },
  {
    accessorKey: "ownerEmail",
    header: "Owner",
    cell: ({ row }) => {
      const shop = row.original;
      return (
        <div className="min-w-35 text-xs text-slate-600">
          <p>{shop.ownerEmail ?? "-"}</p>
          {shop.pendingOwnerEmail && (
            <p className="flex items-center gap-1.5 text-slate-800">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-tag" />
              Moving to {shop.pendingOwnerEmail}
            </p>
          )}
          <p>+91 {shop.whatsapp}</p>
        </div>
      );
    },
  },
  {
    accessorKey: "itemCount",
    header: ({ column }) => (
      <SortableHeader column={column}>Items</SortableHeader>
    ),
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue<number>()}</span>
    ),
  },
  {
    accessorKey: "plan",
    header: ({ column }) => (
      <SortableHeader column={column}>Plan</SortableHeader>
    ),
    cell: ({ row }) => {
      const shop = row.original;
      const planFields = {
        plan: shop.plan,
        planExpiresAt: shop.planExpiresAt ? new Date(shop.planExpiresAt) : null,
      };
      const paid = isPaid(planFields);
      const plan = planOf(planFields);
      return (
        <div className="min-w-20">
          <span
            className={paid ? "font-medium text-brand" : "text-slate-500"}
          >
            {plan.name}
          </span>
          {paid && shop.planExpiresAt && (
            <p className="text-xs text-slate-500">
              till {formatDate(new Date(shop.planExpiresAt))}
            </p>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const order = ["free", "starter", "pro", "business"];
      return (
        order.indexOf(rowA.original.plan) - order.indexOf(rowB.original.plan)
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <SortableHeader column={column}>Joined</SortableHeader>
    ),
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-xs text-slate-500">
        {formatDate(new Date(row.original.createdAt))}
      </span>
    ),
    sortingFn: (rowA, rowB) =>
      new Date(rowA.original.createdAt).getTime() -
      new Date(rowB.original.createdAt).getTime(),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const shop = row.original;
      const planFields = {
        plan: shop.plan,
        planExpiresAt: shop.planExpiresAt ? new Date(shop.planExpiresAt) : null,
      };
      const paid = isPaid(planFields);
      const currentPlan = planOf(planFields);
      return (
        <div className="min-w-55 space-y-2">
          {/* What the admin does most: give paid time and bonus items. */}
          <div className="flex flex-wrap items-center gap-1.5">
              <ActionButton
                size="xs"
                action={adminSetShopPlan.bind(null, shop.id, 1)}
                confirm={`Add 1 month of the paid plan to ${shop.name}?`}
                success={`Added 1 month to ${shop.name}.`}
              >
                +1 month
              </ActionButton>
              <ActionButton
                size="xs"
                action={adminSetShopPlan.bind(null, shop.id, 12)}
                confirm={`Add 1 year of the paid plan to ${shop.name}?`}
                success={`Added 1 year to ${shop.name}.`}
              >
                +1 year
              </ActionButton>
              <PlanDateButton
                shopId={shop.id}
                shopName={shop.name}
                currentDate={
                  paid && shop.planExpiresAt
                    ? dateInIndia(new Date(shop.planExpiresAt))
                    : null
                }
              />
              <BonusItemsButton
                shopId={shop.id}
                shopName={shop.name}
                bonusItems={shop.bonusItems}
              />
          </div>

          {/* Rare and risky actions stay one click away, inside the row, so their confirm dialogs keep working. */}
          <details className="group/more">
            <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              More
              <ChevronDown aria-hidden="true" className="size-3.5 transition-transform group-open/more:rotate-180" />
            </summary>
            <div className="mt-2 space-y-2 border-l border-slate-200 pl-3">
            {(paid || shop.plan !== "free") && (
            <div className="flex flex-wrap items-center gap-1.5">
              {paid &&
                PAID_PLAN_IDS.filter((id) => id !== currentPlan.id).map(
                  (id) => (
                    <ActionButton
                      key={id}
                      size="xs"
                      action={adminSetShopTier.bind(null, shop.id, id)}
                      confirm={`Switch ${shop.name} to the ${PLANS[id].name} plan? The end date stays the same.`}
                      success={`${shop.name} is now on ${PLANS[id].name}.`}
                    >
                      {PLANS[id].name}
                    </ActionButton>
                  ),
                )}
              {shop.plan !== "free" && (
                <ActionButton
                  size="xs"
                  action={adminSetShopPlan.bind(null, shop.id, 0)}
                  confirm={`Move ${shop.name} to the free plan now?`}
                  destructive
                  success={`${shop.name} is now on the free plan.`}
                >
                  Make free
                </ActionButton>
              )}
            </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              <LoginEmailButton
                shopId={shop.id}
                shopName={shop.name}
                pendingEmail={shop.pendingOwnerEmail}
              />
              <ActionButton
                size="xs"
                action={adminSetShopHidden.bind(null, shop.id, !shop.isHidden)}
                confirm={
                  shop.isHidden
                    ? `Show ${shop.name} to the public again?`
                    : `Hide ${shop.name}? Customers will not be able to open it.`
                }
                destructive={!shop.isHidden}
              >
                {shop.isHidden ? "Unhide" : "Hide"}
              </ActionButton>
              <DeleteShopButton
                shopId={shop.id}
                shopName={shop.name}
                slug={shop.slug}
              />
            </div>
            </div>
          </details>
        </div>
      );
    },
  },
];

export function AdminShopsTable({ data }: { data: AdminShopRow[] }) {
  "use no memo";
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const shop = row.original;
      const q = filterValue.toLowerCase();
      return (
        shop.name.toLowerCase().includes(q) ||
        shop.slug.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        (shop.ownerEmail ?? "").toLowerCase().includes(q) ||
        shop.whatsapp.includes(q)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle count={table.getFilteredRowModel().rows.length}>Businesses</SectionTitle>
        <Input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="max-w-xs min-h-9 py-1.5 text-sm"
          placeholder="Name, link, city, email or phone"
          aria-label="Filter businesses"
        />
      </div>

      <div className="rounded-xl border bg-card overflow-x-auto">
        <Table className="w-full min-w-200 text-sm">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-slate-50 text-left text-slate-500"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="px-3 py-2 font-medium">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="align-top transition-colors hover:bg-slate-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="px-3 py-3">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="px-3 py-8 text-center text-slate-500"
                >
                  No businesses found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-4 text-sm text-slate-600">
        <p className="tabular-nums">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount() || 1}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
