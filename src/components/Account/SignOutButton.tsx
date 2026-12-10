"use client";
import { useRouter } from "next/navigation";

import { forgetFavorites } from "@/components/Favorites/store";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({ label }: { label: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        forgetFavorites();
        router.refresh();
      }}
      className="text-primary cursor-pointer underline"
    >
      {label}
    </button>
  );
}
