"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Toaster } from "@/components/ui/sonner";

// The dialog UI is downloaded the first time a page asks something, not with every page.
const DialogView = dynamic(() => import("./DialogView"), { ssr: false });

/*
  In-app replacements for window.confirm and window.prompt.

  The browser versions freeze the whole page until the person answers, which
  shows up as a very slow click (INP) and looks out of place on a phone.
  These return a promise instead, so the call sites stay as short:

    if (await confirmDialog({ title: "Delete this item?" })) ...
    const name = await promptDialog({ title: "Category name" });

  <Feedback /> must be on the page for them to appear.
*/

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  /** Red confirm button, for deleting or hiding things. */
  destructive?: boolean;
};

type PromptOptions = {
  title: string;
  description?: string;
  label?: string;
  defaultValue?: string;
  placeholder?: string;
  type?: "text" | "email" | "date" | "tel";
  /** Earliest allowed date (YYYY-MM-DD), for type "date". */
  min?: string;
  maxLength?: number;
  confirmLabel?: string;
  /** Returns a message to show under the field when the value is not acceptable. */
  validate?: (value: string) => string | null;
};

export type DialogRequest =
  | ({ kind: "confirm"; resolve: (ok: boolean) => void } & ConfirmOptions)
  | ({ kind: "prompt"; resolve: (value: string | null) => void } & PromptOptions);

let show: ((request: DialogRequest) => void) | null = null;

/** Asks a yes/no question. Resolves to false if the person cancels. */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!show) return resolve(false);
    show({ kind: "confirm", resolve, ...options });
  });
}

/** Asks for one value. Resolves to null if the person cancels or leaves it empty. */
export function promptDialog(options: PromptOptions): Promise<string | null> {
  return new Promise((resolve) => {
    if (!show) return resolve(null);
    show({ kind: "prompt", resolve, ...options });
  });
}

function DialogHost() {
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [invalid, setInvalid] = useState<string | null>(null);
  // Guards against answering twice (e.g. submit followed by the close callback).
  const answered = useRef(true);

  useEffect(() => {
    show = (next) => {
      answered.current = false;
      setRequest(next);
      setInvalid(null);
      setCount((n) => n + 1);
      setOpen(true);
    };
    return () => {
      show = null;
    };
  }, []);

  const answer = (value: string | boolean | null) => {
    if (!request || answered.current) return;
    answered.current = true;
    setOpen(false);
    if (request.kind === "confirm") request.resolve(value === true);
    else request.resolve(typeof value === "string" ? value : null);
  };

  if (!request) return null;

  const cancel = () => answer(request.kind === "confirm" ? false : null);

  return (
    <DialogView
      request={request}
      open={open}
      count={count}
      invalid={invalid}
      setInvalid={setInvalid}
      answer={answer}
      cancel={cancel}
    />
  );
}

/** Toasts and dialogs. Rendered once, in the root layout. */
export function Feedback() {
  return (
    <>
      <Toaster />
      <DialogHost />
    </>
  );
}
