import type { Metadata } from "next";

import Signin from "@/components/Auth/SignIn";
import Toaster from "@/components/shared/Toaster";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.signIn.title, robots: { index: false } };
}

export default async function SigninPage() {
  const { locale, t } = await getI18n();
  const { name, logo, logoDark } = await getCompany();

  return (
    <main className="px-4 pt-44 pb-24">
      <div className="shadow-auth dark:shadow-dark-auth container mx-auto max-w-540 rounded-2xl p-8 py-5 sm:px-16">
        <Signin locale={locale} t={t.signIn} brand={{ name, logo, logoDark }} />
      </div>
      <Toaster />
    </main>
  );
}
