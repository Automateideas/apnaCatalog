import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { shops, type Shop } from "@/db/schema";
import { CopyButton } from "@/components/CopyButton";
import { INVITE_REWARD_ITEMS, INVITE_REWARD_MONTHS, MIN_ITEMS_TO_LIST } from "@/lib/catalog-config";
import { inviteUrl } from "@/lib/invite";
import { SITE_NAME, waShareLink } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The shop's invite link, the sellers it brought in, and what it earned for them. */
export async function InviteCard({ shop }: { shop: Pick<Shop, "id" | "slug" | "bonusItems"> }) {
  const invited = await db
    .select({
      name: shops.name,
      itemsGiven: shops.inviteItemsGivenAt,
      monthGiven: shops.inviteRewardedAt,
    })
    .from(shops)
    .where(eq(shops.invitedBy, shop.id))
    .orderBy(desc(shops.createdAt))
    .limit(50);

  const months = invited.filter((s) => s.monthGiven).length * INVITE_REWARD_MONTHS;
  const url = inviteUrl(shop.slug);
  const shareText = `I made an online catalog for my business on ${SITE_NAME}. Customers see my items and order on WhatsApp. Make yours free:\n${url}`;

  return (
    <Card id="invite" className="scroll-mt-20 p-4 sm:p-5">
      <h2 className="font-bold text-slate-900">Invite a seller, get free items</h2>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-600">
        <li>
          <span className="font-semibold text-slate-800">+{INVITE_REWARD_ITEMS} free items</span> for every seller
          who joins through your link and adds {MIN_ITEMS_TO_LIST} items with a photo or logo.
        </li>
        <li>
          <span className="font-semibold text-slate-800">{plural(INVITE_REWARD_MONTHS, "month")} free</span> when
          that seller starts a paid plan.
        </li>
      </ul>
      <p className="mt-3 text-sm text-slate-500">Your invite link</p>
      <p className="font-semibold break-all text-slate-900">{url.replace(/^https?:\/\//, "")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={waShareLink(shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "whatsapp" })}
        >
          Invite on WhatsApp
        </a>
        <CopyButton text={url} label="Copy invite link" />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        The seller must open your link and create their catalog on the same phone, within 30 days.
      </p>

      {invited.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="text-sm font-semibold text-slate-900">
            {plural(invited.length, "seller")} joined through your link
            {shop.bonusItems > 0 && ` · you earned ${shop.bonusItems} free items`}
            {months > 0 && ` · ${plural(months, "free month")}`}
          </p>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {invited.map((s, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-1.5">
                <span className="truncate text-slate-800">{s.name}</span>
                <span
                  className={
                    s.itemsGiven ? "shrink-0 text-xs font-semibold text-green-700" : "shrink-0 text-xs text-slate-500"
                  }
                >
                  {s.itemsGiven
                    ? `+${INVITE_REWARD_ITEMS} items earned`
                    : `Waiting: needs ${MIN_ITEMS_TO_LIST} items and a photo`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
