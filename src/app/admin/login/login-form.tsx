"use client";

import { CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { useActionState, useLayoutEffect, useState } from "react";
import { signIn } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { error: null });
  // Disimpan di state supaya email tidak hilang saat password salah.
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);
  // Next.js mempertahankan keadaan halaman; password disembunyikan lagi saat ditinggalkan.
  useLayoutEffect(() => () => setVisible(false), []);
  const Eye = visible ? EyeOffIcon : EyeIcon;

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-[14px] px-3.5"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            className="rounded-[14px] pr-12 pl-3.5"
          />
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={visible}
            className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-[14px] text-slate-600 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Eye className="size-4.5" aria-hidden />
          </button>
        </div>
      </div>
      {state.error && (
        <p role="alert" className="flex items-center gap-2.5 rounded-[14px] bg-tint-rose px-3.5 py-3 text-[13px] font-semibold text-ink-rose">
          <CircleAlertIcon className="size-4.5 shrink-0" aria-hidden />
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="rounded-full">
        {pending ? "Sedang masuk…" : "Masuk"}
      </Button>
    </form>
  );
}
