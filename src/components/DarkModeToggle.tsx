"use client";

import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "@/lib/dark-mode";
import { cx } from "@/lib/utils";

export function DarkModeToggle({ className }: { className?: string }) {
  const [dark, toggle] = useDarkMode();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cx(
        "flex size-9 items-center justify-center rounded-lg",
        className ?? "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
      )}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}
