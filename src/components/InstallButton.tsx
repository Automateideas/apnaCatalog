"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { useInstallPrompt } from "@/lib/install-prompt";

/** "Install app" button. Hidden when the app is already installed or the browser cannot install it. */
export function InstallButton({ name, className, label = "Install app" }: { name: string; className?: string; label?: string }) {
  const { canPrompt, iosSteps, install } = useInstallPrompt();
  if (!canPrompt && !iosSteps) return null;

  const onClick = async () => {
    if (canPrompt) {
      if (await install()) toast.success(`${name} is on your home screen.`);
      return;
    }
    toast(`Add ${name} to your home screen`, {
      description: "Tap the Share button at the bottom of Safari, then “Add to Home Screen”.",
      duration: 8000,
    });
  };

  return (
    <button type="button" onClick={onClick} className={className}>
      <Download className="size-4" /> {label}
    </button>
  );
}
