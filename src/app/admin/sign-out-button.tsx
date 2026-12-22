import { LogOutIcon } from "lucide-react";

import { signOut } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="ghost" className="w-full justify-start gap-3 rounded-[14px] px-3.5 text-slate-700">
        <LogOutIcon className="size-4.5" aria-hidden />
        <span className="sr-only md:not-sr-only">Keluar</span>
      </Button>
    </form>
  );
}
