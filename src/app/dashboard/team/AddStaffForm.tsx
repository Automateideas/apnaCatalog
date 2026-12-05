"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addStaff } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AddStaffForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addStaff(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(`${email.trim()} can now manage items and orders.`);
      setEmail("");
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
      <Input
        type="email"
        inputMode="email"
        autoComplete="off"
        required
        maxLength={200}
        placeholder="employee@gmail.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Employee's Gmail"
        aria-invalid={error ? true : undefined}
        className="sm:max-w-sm"
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Adding..." : "Add employee"}
      </Button>
      {error && <p className="text-sm text-red-600 sm:self-center">{error}</p>}
    </form>
  );
}
