"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { fill, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { authClient } from "@/lib/auth-client";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/roles";

const inputClass =
  "text-dark focus:border-primary w-full rounded-2xl border border-solid border-black/10 bg-transparent px-5 py-3 text-base outline-none dark:border-white/20 dark:text-white";

export default function ChangePasswordForm({
  locale,
  t,
  rateLimited,
}: {
  locale: Locale;
  t: Dictionary["changePassword"];
  rateLimited: string;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (next !== confirm) {
      toast.error(t.mismatch);
      return;
    }
    if (next === current) {
      toast.error(t.same);
      return;
    }

    setPending(true);
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true,
    });

    if (error) {
      setPending(false);
      if (error.status === 429) toast.error(rateLimited);
      else if (error.code === "INVALID_PASSWORD") toast.error(t.wrongCurrent);
      else toast.error(t.failed);
      return;
    }

    router.push(localePath(locale, "/dashboard"));
    router.refresh();
  };

  const newPassword = fill(t.next, { length: MIN_PASSWORD_LENGTH });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <input
        type="password"
        autoComplete="current-password"
        placeholder={t.current}
        aria-label={t.current}
        required
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        className={inputClass}
      />
      <input
        type="password"
        autoComplete="new-password"
        placeholder={newPassword}
        aria-label={newPassword}
        required
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        value={next}
        onChange={(e) => setNext(e.target.value)}
        className={inputClass}
      />
      <input
        type="password"
        autoComplete="new-password"
        placeholder={t.confirm}
        aria-label={t.confirm}
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className={inputClass}
      />
      <button
        type="submit"
        disabled={pending}
        className="border-primary bg-primary hover:text-primary cursor-pointer rounded-2xl border px-5 py-3 text-base text-white transition-colors duration-300 hover:bg-transparent disabled:opacity-60"
      >
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}
