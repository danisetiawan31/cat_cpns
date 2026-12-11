import { signOut } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="outline" className="w-full">
        Keluar
      </Button>
    </form>
  );
}
