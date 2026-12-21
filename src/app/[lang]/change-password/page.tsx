import type { Metadata } from "next";

import SignOutButton from "@/components/Auth/SignOutButton";
import Toaster from "@/components/shared/Toaster";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/dal";

import ChangePasswordForm from "./ChangePasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.changePassword.title, robots: { index: false } };
}

export default async function ChangePasswordPage() {
  const { user } = await requireStaff({ allowPasswordChange: true });
  const { locale, t } = await getI18n();

  return (
    <section className="px-4 pt-44">
      <div className="shadow-auth dark:shadow-dark-auth container mx-auto max-w-540 rounded-2xl p-8 sm:px-16">
        <h1 className="text-dark mb-2 text-center text-3xl font-semibold dark:text-white">
          {t.changePassword.title}
        </h1>
        {user.mustChangePassword && (
          <p className="text-dark/70 mb-8 text-center text-base dark:text-white/70">
            {t.changePassword.temporary}
          </p>
        )}
        <ChangePasswordForm
          locale={locale}
          t={t.changePassword}
          rateLimited={t.signIn.rateLimited}
        />
        <SignOutButton
          locale={locale}
          label={t.dashboard.signOut}
          className="text-dark/70 hover:text-primary mx-auto mt-4 block min-h-11 cursor-pointer dark:text-white/70"
        />
      </div>
      <Toaster />
    </section>
  );
}
