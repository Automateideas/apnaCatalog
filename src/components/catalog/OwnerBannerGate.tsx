"use client";

import { useEffect, useState } from "react";
import { isShopOwner } from "@/app/actions/shop-owner";
import { OwnerBanner } from "./OwnerBanner";

/** Shows the owner banner once the browser learns the visitor owns this business. */
export function OwnerBannerGate({ slug }: { slug: string }) {
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    let live = true;
    isShopOwner(slug)
      .then((yes) => live && setOwner(yes))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [slug]);
  return owner ? <OwnerBanner /> : null;
}
