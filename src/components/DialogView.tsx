"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DialogRequest } from "./dialogs";

/** What confirmDialog and promptDialog show. Loaded the first time one is asked (see dialogs.tsx). */
export default function DialogView({
  request,
  open,
  count,
  invalid,
  setInvalid,
  answer,
  cancel,
}: {
  request: DialogRequest;
  open: boolean;
  count: number;
  invalid: string | null;
  setInvalid: (problem: string | null) => void;
  answer: (value: string | boolean | null) => void;
  cancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
      <DialogContent
        key={count}
        showCloseButton={false}
        className="text-base"
        initialFocus={request.kind === "prompt" ? inputRef : undefined}
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (request.kind === "confirm") return answer(true);
            const value = inputRef.current?.value.trim() ?? "";
            if (!value) return;
            const problem = request.validate?.(value) ?? null;
            setInvalid(problem);
            if (problem) inputRef.current?.focus();
            else answer(value);
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-lg leading-snug font-bold">{request.title}</DialogTitle>
            {request.description && <DialogDescription>{request.description}</DialogDescription>}
          </DialogHeader>

          {request.kind === "prompt" && (
            <div>
              {request.label && <Label htmlFor="prompt-dialog-input">{request.label}</Label>}
              <Input
                ref={inputRef}
                id="prompt-dialog-input"
                aria-label={request.label ? undefined : request.title}
                type={request.type ?? "text"}
                defaultValue={request.defaultValue}
                placeholder={request.placeholder}
                min={request.min}
                maxLength={request.maxLength}
                inputMode={request.type === "tel" ? "numeric" : undefined}
                autoComplete="off"
                aria-invalid={invalid ? true : undefined}
                aria-describedby={invalid ? "prompt-dialog-error" : undefined}
                onChange={() => invalid && setInvalid(null)}
                required
              />
              {invalid && (
                <p id="prompt-dialog-error" role="alert" className="mt-1.5 text-sm text-destructive">
                  {invalid}
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={cancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={request.kind === "confirm" && request.destructive ? "destructive" : "default"}
            >
              {request.confirmLabel ?? (request.kind === "confirm" ? "Yes" : "Save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
