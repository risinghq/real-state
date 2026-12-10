import { describe, expect, test } from "bun:test";

import { eq } from "drizzle-orm";
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import { NextRequest } from "next/server";

import * as schema from "@/db/schema";
import { defaultLocale, localePath, locales } from "@/i18n/config";
import { checkAdmin, checkStaff } from "@/lib/access";
import { config, proxy } from "@/proxy";

import {
  createUserDirectly,
  database,
  sessionFor,
  signedInAs,
  signIn,
} from "./harness";

const refused = (redirect: string) => ({ ok: false as const, redirect });

describe("checkStaff", () => {
  test("refuses no session and a cookie that is not a session", async () => {
    expect(checkStaff(await sessionFor(null))).toEqual(refused("/signin"));
    expect(
      checkStaff(
        await sessionFor("better-auth.session_token=not-a-real-token"),
      ),
    ).toEqual(refused("/signin"));
  });

  test("lets an agent and an admin in", async () => {
    for (const role of ["agent", "admin"] as const) {
      const { cookie } = await signedInAs(role);
      const access = checkStaff(await sessionFor(cookie));
      expect(access.ok).toBe(true);
      if (access.ok) expect(access.session.user.role).toBe(role);
    }
  });

  test("sends a user with a temporary password to change it", async () => {
    const { cookie } = await signedInAs("agent", true);
    const session = await sessionFor(cookie);
    expect(checkStaff(session)).toEqual(refused("/change-password"));
    expect(checkAdmin(session)).toEqual(refused("/change-password"));
    // The change-password page itself opts out.
    expect(checkStaff(session, { allowPasswordChange: true }).ok).toBe(true);
  });

  test("refuses a banned user even when the session row survives", async () => {
    const agent = await signedInAs("agent");
    // Set the flag directly, so the session row survives.
    await database
      .update(schema.user)
      .set({ banned: true })
      .where(eq(schema.user.id, agent.id));
    expect(await sessionFor(agent.cookie)).not.toBeNull();
    expect(checkStaff(await sessionFor(agent.cookie))).toEqual(
      refused("/signin"),
    );
  });

  test("lets a user through once a timed ban has expired", async () => {
    const agent = await signedInAs("agent");
    await database
      .update(schema.user)
      .set({ banned: true, banExpires: new Date(Date.now() - 60_000) })
      .where(eq(schema.user.id, agent.id));
    expect(checkStaff(await sessionFor(agent.cookie)).ok).toBe(true);

    await database
      .update(schema.user)
      .set({ banExpires: new Date(Date.now() + 60_000) })
      .where(eq(schema.user.id, agent.id));
    expect(checkStaff(await sessionFor(agent.cookie))).toEqual(
      refused("/signin"),
    );
  });

  test("refuses a role that is not admin or agent", async () => {
    const user = await createUserDirectly("agent");
    const { cookie } = await signIn(user.email);
    for (const role of ["user", "admin,agent", "superadmin", ""]) {
      await database
        .update(schema.user)
        .set({ role })
        .where(eq(schema.user.id, user.id));
      expect(checkStaff(await sessionFor(cookie))).toEqual(refused("/signin"));
    }
  });

  test("a session that was revoked no longer passes", async () => {
    const agent = await signedInAs("agent");
    await database
      .delete(schema.session)
      .where(eq(schema.session.userId, agent.id));
    expect(checkStaff(await sessionFor(agent.cookie))).toEqual(
      refused("/signin"),
    );
  });
});

describe("checkAdmin", () => {
  test("refuses no session", async () => {
    expect(checkAdmin(await sessionFor(null))).toEqual(refused("/signin"));
  });

  test("refuses an agent and sends them to the dashboard", async () => {
    const { cookie } = await signedInAs("agent");
    expect(checkAdmin(await sessionFor(cookie))).toEqual(refused("/dashboard"));
  });

  test("lets an admin in", async () => {
    const { cookie } = await signedInAs("admin");
    expect(checkAdmin(await sessionFor(cookie)).ok).toBe(true);
  });

  test("refuses a banned admin", async () => {
    const admin = await signedInAs("admin");
    await database
      .update(schema.user)
      .set({ banned: true })
      .where(eq(schema.user.id, admin.id));
    expect(checkAdmin(await sessionFor(admin.cookie))).toEqual(
      refused("/signin"),
    );
  });
});

const request = (path: string, headers?: Record<string, string>) =>
  new NextRequest(`http://localhost:3000${path}`, { headers });
const target = (response: Response) =>
  response.headers.get("location")?.replace("http://localhost:3000", "");
const matchers = config.matcher.map((pattern) => pathToRegexp(pattern));
// Next's own testing helper breaks AsyncLocalStorage for the other test files.
const matches = (path: string) => matchers.some((regexp) => regexp.test(path));

describe("proxy", () => {
  test("runs on pages, not on the API, Next.js files or public files", () => {
    for (const url of ["/", "/signin", "/en/dashboard/staff"]) {
      expect(matches(url)).toBe(true);
    }
    for (const url of ["/api/auth/ok", "/_next/static/a.js", "/icon.png"]) {
      expect(matches(url)).toBe(false);
    }
  });

  // One of these two blocks runs, by the number of languages in site.config.ts.
  describe.skipIf(locales.length === 1)("with two languages", () => {
    test.each([
      [{}, localePath(defaultLocale, "/properties?page=2")],
      [{ "accept-language": "en-GB,es;q=0.5" }, "/en/properties?page=2"],
      [{ "accept-language": "es;q=0.4,en;q=0.9" }, "/en/properties?page=2"],
      [{ "accept-language": "es,en;q=0.5" }, "/es/properties?page=2"],
      [
        { "accept-language": "fr" },
        localePath(defaultLocale, "/properties?page=2"),
      ],
      [
        { "accept-language": "es", cookie: "locale=en" },
        "/en/properties?page=2",
      ],
    ])("sends an unprefixed path with %p to %s", (headers, expected) => {
      expect(target(proxy(request("/properties?page=2", headers)))).toBe(
        expected,
      );
    });

    test("remembers the language of a page load, not of a prefetch", () => {
      const load = proxy(request("/en", { "sec-fetch-dest": "document" }));
      expect(load.headers.get("set-cookie")).toContain("locale=en");
      const prefetch = proxy(request("/en", { "sec-fetch-dest": "empty" }));
      expect(prefetch.headers.get("set-cookie")).toBeNull();
    });
  });

  describe.skipIf(locales.length > 1)("with one language", () => {
    test("serves an unprefixed path without a redirect or a cookie", () => {
      const response = proxy(
        request("/properties?page=2", { "sec-fetch-dest": "document" }),
      );
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        `http://localhost:3000/${defaultLocale}/properties?page=2`,
      );
      expect(target(response)).toBeUndefined();
      expect(response.headers.get("set-cookie")).toBeNull();
    });

    test("sends a prefixed path to the unprefixed one", () => {
      // The disabled language too, so that old links keep working.
      for (const locale of ["es", "en"]) {
        expect(target(proxy(request(`/${locale}/properties?page=2`)))).toBe(
          "/properties?page=2",
        );
      }
    });
  });

  test("redirects a request with no session cookie", () => {
    const response = proxy(
      request(localePath(defaultLocale, "/dashboard/staff")),
    );
    expect(response.status).toBe(307);
    expect(target(response)).toBe(localePath(defaultLocale, "/signin"));
  });

  test("lets a request with a session cookie through, in both cookie spellings", () => {
    for (const name of [
      "better-auth.session_token",
      "__Secure-better-auth.session_token",
    ]) {
      const response = proxy(
        request(localePath(defaultLocale, "/dashboard"), {
          cookie: `${name}=abc`,
        }),
      );
      expect(response.status).toBe(200);
    }
  });

  test("passes a forged cookie, which is why the pages check the session themselves", async () => {
    const forged = "better-auth.session_token=forged";
    const response = proxy(
      request(localePath(defaultLocale, "/dashboard"), { cookie: forged }),
    );
    expect(response.status).toBe(200);
    expect(checkStaff(await sessionFor(forged))).toEqual(refused("/signin"));
  });
});
