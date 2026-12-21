"use client";
import { Heart, Menu, Moon, Phone, Sun, User, X } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { locales, localePath, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { site } from "@/site.config";

import NavLink from "./Navigation/NavLink";

type Props = {
  locale: Locale;
  languageNames: Record<Locale, string>;
  nav: Dictionary["nav"];
  t: Dictionary["header"];
  // Whether visitors can have an account here.
  accounts: boolean;
};

export default function Header({
  locale,
  languageNames,
  nav,
  t,
  accounts,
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

  const items = [
    { href: home, label: nav.home },
    { href: localePath(locale, "/properties"), label: nav.properties },
    { href: localePath(locale, "/sell"), label: nav.sell },
    { href: localePath(locale, "/favorites"), label: nav.favorites },
    { href: localePath(locale, "/blogs"), label: nav.blog },
    { href: localePath(locale, "/contactus"), label: nav.contact },
    ...(accounts
      ? [{ href: localePath(locale, "/account"), label: nav.account }]
      : []),
  ];

  return (
    <header
      className={`fixed z-50 h-24 w-full px-5 py-1 transition-[top] duration-300 2xl:px-0${sticky ? "top-3" : "top-0"}`}
    >
      <nav
        className={`max-w-8xl container mx-auto flex items-center justify-between gap-2 py-4 transition-[background-color,box-shadow] duration-300 ${sticky ? "dark:bg-dark rounded-full bg-white px-4 shadow-lg" : ""}`}
      >
        <Link href={home}>
          <Image
            src="/images/header/dark-logo.svg"
            alt={site.name}
            width={140}
            height={40}
            className={onHero ? "block" : "dark:hidden"}
          />
          <Image
            src="/images/header/logo.svg"
            alt={site.name}
            width={140}
            height={40}
            className={onHero ? "hidden" : "hidden dark:block"}
          />
        </Link>
        <div
          className={`flex items-center gap-1 sm:gap-4 ${onHero ? "text-dark" : "text-dark dark:text-white"}`}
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
                className="hover:text-primary flex size-11 items-center justify-center font-semibold uppercase"
              >
                {other}
                <span className="sr-only"> {languageNames[other]}</span>
              </a>
            ))}
          {/* A phone has no room for it; the menu links there too. */}
          <Link
            href={localePath(locale, "/favorites")}
            aria-label={nav.favorites}
            className="hover:text-primary flex size-11 items-center justify-center not-sm:hidden"
          >
            <Heart aria-hidden className="size-6" />
          </Link>
          {accounts && (
            <Link
              href={localePath(locale, "/account")}
              prefetch={false}
              aria-label={nav.account}
              className="hover:text-primary flex size-11 items-center justify-center not-sm:hidden"
            >
              <User aria-hidden className="size-6" />
            </Link>
          )}
          <button
            type="button"
            aria-label={t.toggleTheme}
            className="hover:text-primary flex size-11 cursor-pointer items-center justify-center"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun aria-hidden className="size-7 dark:hidden" />
            <Moon aria-hidden className="hidden size-7 dark:block" />
          </button>
          <a
            href={`tel:${site.phone}`}
            className="hover:text-primary flex min-h-11 items-center gap-2 border-r border-current pr-4 not-lg:hidden"
          >
            <Phone aria-hidden className="size-5" />
            {site.phone}
          </a>
          <button
            type="button"
            aria-label={t.openMenu}
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className={`flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-3 rounded-full border font-semibold transition-colors sm:px-5 sm:py-3 ${
              onHero
                ? "bg-dark border-dark hover:text-dark text-white hover:bg-transparent"
                : "bg-dark border-dark hover:text-dark dark:text-dark text-white hover:bg-transparent dark:border-white dark:bg-white dark:hover:bg-transparent dark:hover:text-white"
            }`}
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
                    active={
                      item.href === home
                        ? pathname === home
                        : pathname.startsWith(item.href)
                    }
                    onClick={closeMenu}
                  />
                ))}
              </ul>
              <Link
                href={localePath(locale, "/dashboard")}
                prefetch={false}
                onClick={closeMenu}
                className="bg-primary border-primary text-dark hover:text-primary mt-3 rounded-full border px-8 py-4 font-semibold transition-colors hover:bg-transparent"
              >
                {nav.staffArea}
              </Link>
            </nav>
          </div>

          <div className="my-16 flex flex-col items-start gap-1 text-white">
            <p className="sm:text-xm text-white/60">{t.contact}</p>
            <a
              href={`mailto:${site.email}`}
              className="sm:text-xm hover:text-primary font-medium"
            >
              {site.email}
            </a>
            <a
              href={`tel:${site.phone}`}
              className="sm:text-xm hover:text-primary font-medium"
            >
              {site.phone}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
