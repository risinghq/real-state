"use client";
import { Heart, Menu, Moon, Phone, Sun, User, X } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { locales, localePath, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

import BrandLogo, { type Brand } from "../BrandLogo";
import NavLink from "./Navigation/NavLink";

type Props = {
  locale: Locale;
  languageNames: Record<Locale, string>;
  nav: Dictionary["nav"];
  t: Dictionary["header"];
  // Whether visitors can have an account here.
  accounts: boolean;
  company: Brand & { phone: string; email: string };
};

export default function Header({
  locale,
  languageNames,
  nav,
  t,
  accounts,
  company,
}: Props) {
  const [sticky, setSticky] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const path = stripLocale(usePathname());
  const pathname = localePath(locale, path);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const handleScroll = () => setSticky(window.scrollY >= 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const home = localePath(locale, "/");
  // The home page hero is light in both themes, so the header over it is dark.
  const onHero = pathname === home && !sticky;
  const closeMenu = () => menu.current?.close();

  const isActive = (href: string) =>
    href === home ? pathname === home : pathname.startsWith(href);

  // What a visitor comes for. A wide screen shows these without the menu.
  const main = [
    { href: localePath(locale, "/properties"), label: nav.properties },
    { href: localePath(locale, "/sell"), label: nav.sell },
    { href: localePath(locale, "/contactus"), label: nav.contact },
  ];
  const items = [
    { href: home, label: nav.home },
    ...main,
    { href: localePath(locale, "/favorites"), label: nav.favorites },
    { href: localePath(locale, "/blogs"), label: nav.blog },
    ...(accounts
      ? [{ href: localePath(locale, "/account"), label: nav.account }]
      : []),
  ];

  return (
    <header
      className={`fixed z-50 h-24 w-full px-5 py-1 transition-[top] duration-300 2xl:px-0 ${sticky ? "top-3" : "top-0"}`}
    >
      <nav
        className={`max-w-8xl container mx-auto flex items-center justify-between gap-2 py-4 transition-[background-color,box-shadow] duration-300 ${sticky ? "dark:bg-dark rounded-full bg-white px-4 shadow-lg" : ""}`}
      >
        <Link href={home}>
          <BrandLogo brand={company} alwaysLight={onHero} />
        </Link>
        <ul
          className={`flex items-center gap-8 not-lg:hidden ${onHero ? "text-dark" : "text-dark dark:text-white"}`}
        >
          {main.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className="decoration-primary flex min-h-11 items-center font-medium decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div
          className={`flex items-center gap-1 sm:gap-2 ${onHero ? "text-dark" : "text-dark dark:text-white"}`}
        >
          {locales
            .filter((other) => other !== locale)
            .map((other) => (
              // A full load, because the root layout sets the page language.
              <a
                key={other}
                href={localePath(other, path)}
                hrefLang={other}
                lang={other}
                className="flex size-11 items-center justify-center rounded-full font-semibold uppercase transition-[background-color] duration-150 hover:bg-current/10"
              >
                {other}
                <span className="sr-only"> {languageNames[other]}</span>
              </a>
            ))}
          {/* A phone has no room for it; the menu links there too. */}
          <Link
            href={localePath(locale, "/favorites")}
            aria-label={nav.favorites}
            className="flex size-11 items-center justify-center rounded-full transition-[background-color] duration-150 not-sm:hidden hover:bg-current/10"
          >
            <Heart aria-hidden className="size-6" />
          </Link>
          {accounts && (
            <Link
              href={localePath(locale, "/account")}
              prefetch={false}
              aria-label={nav.account}
              className="flex size-11 items-center justify-center rounded-full transition-[background-color] duration-150 not-sm:hidden hover:bg-current/10"
            >
              <User aria-hidden className="size-6" />
            </Link>
          )}
          <a
            href={`tel:${company.phone}`}
            className="decoration-primary flex min-h-11 items-center gap-2 font-medium decoration-2 underline-offset-8 not-xl:hidden hover:underline"
          >
            <Phone aria-hidden className="size-5" />
            {company.phone}
          </a>
          <button
            type="button"
            aria-label={t.openMenu}
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className="hover:bg-dark hover:border-dark dark:hover:text-dark flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-current/30 font-medium transition-[color,background-color,scale] duration-150 hover:text-white active:scale-[0.97] sm:ml-2 sm:px-4 dark:hover:bg-white"
          >
            <Menu aria-hidden className="size-5" />
            <span className="not-sm:hidden">{t.menu}</span>
          </button>
        </div>
      </nav>

      <dialog
        ref={menu}
        aria-label={t.menu}
        // A click on the backdrop or Escape closes it.
        closedby="any"
        className="bg-dark no-scrollbar fixed top-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-2xl translate-x-full overflow-auto shadow-lg transition-[translate,overlay,display] transition-discrete duration-300 ease-out backdrop:bg-black/50 open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full"
      >
        <div className="flex min-h-full flex-col justify-between px-8 sm:px-20">
          <div>
            <div className="py-10">
              <button
                type="button"
                onClick={closeMenu}
                aria-label={t.closeMenu}
                className="text-dark cursor-pointer rounded-full bg-white p-3"
              >
                <X aria-hidden className="size-6" />
              </button>
            </div>
            <nav className="flex flex-col items-start gap-4">
              <ul className="w-full">
                {items.map((item) => (
                  <NavLink
                    key={item.href}
                    {...item}
                    active={isActive(item.href)}
                    onClick={closeMenu}
                  />
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-12 mb-8 flex flex-col items-start gap-1 text-white">
            <p className="sm:text-xm text-white/60">{t.contact}</p>
            <a
              href={`mailto:${company.email}`}
              className="sm:text-xm hover:text-primary font-medium"
            >
              {company.email}
            </a>
            <a
              href={`tel:${company.phone}`}
              className="sm:text-xm hover:text-primary font-medium"
            >
              {company.phone}
            </a>
            <div className="mt-6 flex w-full flex-wrap items-center justify-between gap-x-6 border-t border-white/15 pt-4 text-white/70">
              <button
                type="button"
                className="hover:text-primary flex min-h-11 cursor-pointer items-center gap-2"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
              >
                <Moon aria-hidden className="size-5 dark:hidden" />
                <Sun aria-hidden className="hidden size-5 dark:block" />
                <span className="dark:hidden">{t.darkTheme}</span>
                <span className="hidden dark:inline">{t.lightTheme}</span>
              </button>
              <Link
                href={localePath(locale, "/dashboard")}
                prefetch={false}
                onClick={closeMenu}
                className="hover:text-primary flex min-h-11 items-center"
              >
                {nav.staffArea}
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
