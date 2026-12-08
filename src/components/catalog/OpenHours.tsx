"use client";

import { useSyncExternalStore } from "react";
import type { BusinessHour } from "@/db/schema";
import { isOpenNow, weeklySchedule } from "@/lib/business-hours";
import { cx } from "@/lib/utils";

const noop = () => () => {};

/**
 * Open / closed badge with the week's hours. Worked out in the browser: the page HTML is
 * cached, so the server cannot know the visitor's "now". Until then it reads "Opening hours".
 */
export function OpenHours({ hours }: { hours: BusinessHour[] }) {
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const status = inBrowser ? isOpenNow(hours) : null;
  const week = weeklySchedule(hours).map((row) => ({ ...row, isToday: inBrowser && row.isToday }));

  return (
    <details className="group">
      <summary
        className={cx(
          "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full px-2.5 py-1 font-medium select-none",
          !status
            ? "bg-(--ps) text-(--pa)"
            : status.open
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
        )}
      >
        {status && (
          <span className={cx("size-1.5 rounded-full", status.open ? "bg-emerald-500" : "bg-red-500")} />
        )}
        {status ? status.label : "Opening hours"}
        <svg
          className="size-3 opacity-60 transition-transform group-open:rotate-180"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="t-card mt-2 w-56 overflow-hidden p-0">
        {week.map((row) => (
          <div
            key={row.day}
            className={cx(
              "flex items-center justify-between px-3 py-1.5 text-xs",
              row.isToday ? "bg-(--ps) font-semibold text-(--pa)" : "text-(--t-muted)",
            )}
          >
            <span>{row.day}</span>
            <span className={row.hours === "Closed" ? "opacity-50" : ""}>{row.hours}</span>
          </div>
        ))}
      </div>
    </details>
  );
}
