import { mock } from "bun:test";
import { afterAll, beforeEach, describe, expect, test } from "bun:test";

import { eq } from "drizzle-orm";

import * as schema from "@/db/schema";

import {
  database,
  headersFor,
  PASSWORD,
  signedInAs,
  signIn,
  uniqueEmail,
} from "./harness";

// These tests call the real server actions and the real route handler. Only the
// pieces that need Next's request scope are stubbed, the way Next behaves inside
// a request: headers() returns the request's headers and redirect() throws.
// revalidatePath() throws outside a request, so it is stubbed to record its
// calls. Better Auth, the data access layer and the database are all real.

const request = { headers: new Headers() };
const revalidated: string[] = [];

class Redirect extends Error {
  constructor(public target: string) {
    super(`NEXT_REDIRECT ${target}`);
  }
}

await mock.module("next/headers", () => ({
  headers: async () => request.headers,
  cookies: async () => ({ set() {}, get() {}, getAll: () => [] }),
}));
await mock.module("next/navigation", () => ({
  redirect: (target: string) => {
    throw new Redirect(target);
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
await mock.module("next/cache", () => ({
  revalidatePath: (path: string) => void revalidated.push(path),
}));

// Imported after the stubs, so the actions see them.
const photos = await import("@/app/api/photos/route");
const listingActions = await import("@/app/[lang]/dashboard/listings/actions");
const agentActions = await import("@/app/[lang]/dashboard/agents/actions");
const { saveCompanyAction } =
  await import("@/app/[lang]/dashboard/company/actions");
const { getCompany } = await import("@/lib/company");
const { sendEnquiryAction } = await import("@/components/Contact/actions");
const { deleteEnquiryAction } =
  await import("@/app/[lang]/dashboard/enquiries/actions");
const actions =
  (await import("@/app/[lang]/dashboard/staff/actions")) as Record<
    string,
    (input: unknown) => Promise<unknown>
  >;
const route = (await import("@/app/api/auth/[...all]/route")) as Record<
  string,
  (request: Request) => Promise<Response>
>;

const as = (cookie: string | null) => {
  request.headers = headersFor(cookie);
};

async function refusal(operation: () => Promise<unknown>) {
  try {
    await operation();
  } catch (error) {
    if (error instanceof Redirect) return error.target;
    throw error;
  }
  return null;
}

const byId = <T extends { id: string }>(list: T[]) =>
  list.toSorted((a, b) => a.id.localeCompare(b.id));

// Every row of every auth table, so any change at all shows up.
async function snapshot() {
  const rows = {
    users: await database.select().from(schema.user),
    sessions: await database.select().from(schema.session),
    accounts: await database.select().from(schema.account),
  };
  return JSON.stringify({
    users: byId(rows.users),
    sessions: byId(rows.sessions),
    accounts: byId(rows.accounts),
  });
}

async function userRow(id: string) {
  const [row] = await database
    .select()
    .from(schema.user)
    .where(eq(schema.user.id, id));
  return row;
}

async function sessionCount(userId: string) {
  return (
    await database
      .select()
      .from(schema.session)
      .where(eq(schema.session.userId, userId))
  ).length;
}

async function userByEmail(email: string) {
  const [row] = await database
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, email));
  return row;
}

type Target = { id: string; email: string; newEmail: string };

// Valid-looking input for each action: it would change something if it ran.
// Keyed by the action's export name. Every exported action runs against it.
const cases: Record<
  string,
  {
    input: (t: Target) => unknown;
    // Prepares the target so the action has something to do.
    prepare?: (t: Target) => Promise<void>;
    // Proves the action did its job when an admin calls it.
    done: (t: Target) => Promise<void>;
  }
> = {
  createStaffAction: {
    input: (t) => ({
      name: "New",
      email: t.newEmail,
      password: "temporary-password",
      role: "agent",
    }),
    done: async (t) => {
      const row = await userByEmail(t.newEmail);
      expect(row?.role).toBe("agent");
      expect(row?.mustChangePassword).toBe(true);
    },
  },
  setStaffRoleAction: {
    input: (t) => ({ userId: t.id, role: "admin" }),
    done: async (t) => expect((await userRow(t.id))?.role).toBe("admin"),
  },
  banStaffAction: {
    input: (t) => ({ userId: t.id, reason: "test" }),
    done: async (t) => {
      expect((await userRow(t.id))?.banned).toBe(true);
      expect(await sessionCount(t.id)).toBe(0);
    },
  },
  unbanStaffAction: {
    input: (t) => ({ userId: t.id }),
    prepare: async (t) => {
      await database
        .update(schema.user)
        .set({ banned: true })
        .where(eq(schema.user.id, t.id));
    },
    done: async (t) => expect((await userRow(t.id))?.banned).toBe(false),
  },
  revokeStaffSessionsAction: {
    input: (t) => ({ userId: t.id }),
    done: async (t) => expect(await sessionCount(t.id)).toBe(0),
  },
  resetStaffPasswordAction: {
    input: (t) => ({ userId: t.id, password: "an-attackers-password" }),
    done: async (t) => {
      expect((await userRow(t.id))?.mustChangePassword).toBe(true);
      expect((await signIn(t.email)).response.status).toBe(401);
      expect(
        (await signIn(t.email, "an-attackers-password")).response.status,
      ).toBe(200);
    },
  },
};

async function newTarget(): Promise<Target> {
  const victim = await signedInAs("agent");
  return {
    id: victim.id,
    email: victim.email,
    newEmail: uniqueEmail("created"),
  };
}

const exported = Object.entries(actions)
  .filter(([, value]) => typeof value === "function")
  .map(([name]) => name)
  .toSorted();

describe("server actions, called for real", () => {
  for (const name of exported) {
    describe(name, () => {
      test("with no session it redirects to /signin and changes nothing", async () => {
        const target = await newTarget();
        const before = await snapshot();
        const calls = revalidated.length;

        as(null);
        expect(
          await refusal(() => actions[name](cases[name].input(target))),
        ).toBe("/signin");

        expect(await snapshot()).toBe(before);
        expect(revalidated.length).toBe(calls);
      });

      test("with a cookie that is not a session it redirects to /signin", async () => {
        const target = await newTarget();
        const before = await snapshot();

        as("better-auth.session_token=forged");
        expect(
          await refusal(() => actions[name](cases[name].input(target))),
        ).toBe("/signin");

        expect(await snapshot()).toBe(before);
      });

      test("with an agent session it redirects to /dashboard and changes nothing", async () => {
        const agent = await signedInAs("agent");
        const target = await newTarget();
        await cases[name].prepare?.(target);
        const before = await snapshot();
        const calls = revalidated.length;

        as(agent.cookie);
        expect(
          await refusal(() => actions[name](cases[name].input(target))),
        ).toBe("/dashboard");

        expect(await snapshot()).toBe(before);
        expect(revalidated.length).toBe(calls);
      });

      test("with an agent who must change a temporary password it redirects to /change-password", async () => {
        const agent = await signedInAs("agent", true);
        const target = await newTarget();
        const before = await snapshot();

        as(agent.cookie);
        expect(
          await refusal(() => actions[name](cases[name].input(target))),
        ).toBe("/change-password");

        expect(await snapshot()).toBe(before);
      });

      test("with an admin session it does its job", async () => {
        const admin = await signedInAs("admin");
        const target = await newTarget();
        await cases[name].prepare?.(target);
        const before = await snapshot();
        const calls = revalidated.length;

        as(admin.cookie);
        expect(await actions[name](cases[name].input(target))).toEqual({
          ok: true,
        });

        expect(await snapshot()).not.toBe(before);
        await cases[name].done(target);
        expect(revalidated.slice(calls)).toEqual(["/[lang]/dashboard/staff"]);
      });
    });
  }

  test("the session is read for each call, not remembered from the last one", async () => {
    const admin = await signedInAs("admin");
    const agent = await signedInAs("agent");
    const target = await newTarget();
    const input = { userId: target.id, role: "admin" };

    as(admin.cookie);
    expect(await actions.setStaffRoleAction(input)).toEqual({ ok: true });
    await database
      .update(schema.user)
      .set({ role: "agent" })
      .where(eq(schema.user.id, target.id));

    as(agent.cookie);
    expect(await refusal(() => actions.setStaffRoleAction(input))).toBe(
      "/dashboard",
    );
    as(null);
    expect(await refusal(() => actions.setStaffRoleAction(input))).toBe(
      "/signin",
    );
    expect((await userRow(target.id))?.role).toBe("agent");
  });

  test("a banned admin whose session row survives is refused", async () => {
    const admin = await signedInAs("admin");
    const target = await newTarget();
    // Set the flag directly, so the session row survives.
    await database
      .update(schema.user)
      .set({ banned: true })
      .where(eq(schema.user.id, admin.id));
    const before = await snapshot();

    as(admin.cookie);
    for (const name of exported) {
      expect(
        await refusal(() => actions[name](cases[name].input(target))),
      ).toBe("/signin");
    }
    expect(await snapshot()).toBe(before);
  });
});

const SAMPLE = "sample-hm-001";
const sample = () =>
  database.select().from(schema.listing).where(eq(schema.listing.id, SAMPLE));

describe("listing actions, called for real", () => {
  test("with no session none of them changes a listing", async () => {
    const before = await sample();
    const calls = revalidated.length;
    const input = { ...before[0], name: "Taken over" };
    expect(before).toHaveLength(1);

    as(null);
    for (const action of Object.values(listingActions)) {
      expect(await refusal(() => action(input))).toBe("/signin");
    }

    expect(await sample()).toEqual(before);
    expect(revalidated.length).toBe(calls);
  });

  test("an agent cannot delete a listing", async () => {
    const agent = await signedInAs("agent");

    as(agent.cookie);
    expect(
      await refusal(() => listingActions.deleteListingAction({ id: SAMPLE })),
    ).toBe("/dashboard");
    expect(await sample()).toHaveLength(1);
  });
});

const agents = () => database.select().from(schema.agent);

test("only an admin changes who represents the site", async () => {
  const before = await agents();
  const input = { ...before[0], name: "Taken over", whatsapp: "", photo: "" };
  const refusedTo = (target: string) =>
    Promise.all(
      Object.values(agentActions).map(async (action) =>
        expect(await refusal(() => action(input))).toBe(target),
      ),
    );

  as(null);
  await refusedTo("/signin");
  as((await signedInAs("agent")).cookie);
  await refusedTo("/dashboard");
  expect(await agents()).toEqual(before);
});

describe("company details", () => {
  const details = {
    name: "Inmobiliaria Prueba",
    phone: "+51 1 555 0100",
    email: "contacto@example.invalid",
    whatsapp: "+51 999 111 222",
    address: "Av. Larco 100, Miraflores",
    logo: "",
    logoDark: "",
    owner: "",
    taxId: "20123456789",
    agentRegistration: "",
    complaintsBookUrl: "",
    socials: { Facebook: "https://facebook.com/prueba", Instagram: "" },
  };
  afterAll(() => database.delete(schema.company));

  test("only an admin saves them", async () => {
    as(null);
    expect(await refusal(() => saveCompanyAction(details))).toBe("/signin");
    as((await signedInAs("agent")).cookie);
    expect(await refusal(() => saveCompanyAction(details))).toBe("/dashboard");
    expect(await database.select().from(schema.company)).toEqual([]);
  });

  test("a second save replaces the first", async () => {
    as((await signedInAs("admin")).cookie);
    expect(await saveCompanyAction(details)).toEqual({ ok: true });
    const renamed = { ...details, name: "Nuevo Nombre", taxId: "" };
    expect(await saveCompanyAction(renamed)).toEqual({ ok: true });

    expect(await getCompany()).toMatchObject({
      name: "Nuevo Nombre",
      whatsapp: "51999111222",
      logo: null,
      taxId: null,
      socials: { Facebook: "https://facebook.com/prueba" },
    });
  });

  test("a link that is not https is refused", async () => {
    as((await signedInAs("admin")).cookie);
    const link = "javascript:alert(1)";
    const refused = { ok: false, error: "invalidLink" } as const;
    expect(
      await saveCompanyAction({ ...details, complaintsBookUrl: link }),
    ).toEqual(refused);
    expect(
      await saveCompanyAction({ ...details, socials: { Facebook: link } }),
    ).toEqual(refused);
  });
});

const ENQUIRY = {
  name: "Ana Ruiz",
  email: "ana@example.invalid",
  phone: "+51 999 111 222",
  message: "Is it still for sale?",
  reference: "HM-008",
};

// Each test sends from its own address, so their hourly limits stay apart.
const from = (address: string) => {
  request.headers = new Headers({ "x-forwarded-for": address });
};

const enquiriesFrom = (email: string) =>
  database.select().from(schema.enquiry).where(eq(schema.enquiry.email, email));

describe("enquiry actions, called for real", () => {
  test("a visitor's enquiry is stored without their address", async () => {
    const email = uniqueEmail("enquiry");
    from("203.0.113.1");

    expect(await sendEnquiryAction({ ...ENQUIRY, email })).toEqual({
      ok: true,
    });

    const [row] = await enquiriesFrom(email);
    expect(row).toMatchObject({ name: "Ana Ruiz", reference: "HM-008" });
    expect(JSON.stringify(row)).not.toContain("203.0.113.1");
  });

  test("an invalid or automated enquiry stores nothing", async () => {
    const email = uniqueEmail("enquiry");
    const input = { ...ENQUIRY, email };
    from("203.0.113.2");

    expect(await sendEnquiryAction({ ...input, phone: "call me" })).toEqual({
      ok: false,
      error: "invalidPhone",
    });
    // A bot is told it worked, so it does not try something else.
    expect(
      await sendEnquiryAction({ ...input, website: "https://spam.invalid" }),
    ).toEqual({ ok: true });
    expect(await enquiriesFrom(email)).toHaveLength(0);
  });

  test("a visit is asked for on a real day that has not passed", async () => {
    from("203.0.113.40");
    const email = "visit@example.invalid";
    const visitOn = (visitDate: string) =>
      sendEnquiryAction({ ...ENQUIRY, email, visitDate });
    const refused = ["2020-01-01", "2099-02-30", "tomorrow"];
    expect(await Promise.all(refused.map(visitOn))).toEqual(
      refused.map(() => ({ ok: false, error: "invalidVisit" })),
    );
    expect(await enquiriesFrom(email)).toHaveLength(0);

    expect(await visitOn("2099-03-02")).toMatchObject({ ok: true });
    expect(await enquiriesFrom(email)).toMatchObject([
      { kind: "question", visitDate: "2099-03-02" },
    ]);
  });

  test("a valuation needs the property, and only a question needs a message", async () => {
    from("203.0.113.30");
    const email = "valuation@example.invalid";
    const { message: _, ...sender } = ENQUIRY;
    const input = {
      ...sender,
      email,
      kind: "valuation",
      address: "Av. Larco 345, Miraflores, Lima",
      propertyType: "apartment",
      area: "",
    };
    const refused = [
      [{ ...input, address: "" }, "invalidAddress"],
      [{ ...input, propertyType: "castle" }, "invalidInput"],
      [{ ...input, area: "-5" }, "invalidNumber"],
      [{ ...input, message: "x".repeat(2001) }, "invalidMessage"],
      [{ ...input, kind: "question" }, "invalidMessage"],
    ] as const;
    expect(
      await Promise.all(refused.map(([data]) => sendEnquiryAction(data))),
    ).toEqual(refused.map(([, error]) => ({ ok: false, error })));
    expect(await enquiriesFrom(email)).toHaveLength(0);

    expect(await sendEnquiryAction(input)).toMatchObject({ ok: true });
    expect(await enquiriesFrom(email)).toMatchObject([
      {
        kind: "valuation",
        address: input.address,
        propertyType: "apartment",
        area: null,
        message: null,
      },
    ]);
  });

  test("one address gets a few enquiries an hour, even all at once", async () => {
    const email = uniqueEmail("enquiry");
    from("203.0.113.3");

    const results = await Promise.all(
      Array.from({ length: 8 }, () => sendEnquiryAction({ ...ENQUIRY, email })),
    );
    expect(results.filter((result) => result.ok)).toHaveLength(5);
    expect(await enquiriesFrom(email)).toHaveLength(5);

    from("203.0.113.4");
    expect(await sendEnquiryAction({ ...ENQUIRY, email })).toEqual({
      ok: true,
    });
  });

  test("only an admin deletes an enquiry", async () => {
    const email = uniqueEmail("enquiry");
    from("203.0.113.5");
    await sendEnquiryAction({ ...ENQUIRY, email });
    const form = new FormData();
    form.set("id", (await enquiriesFrom(email))[0]?.id ?? "");

    as(null);
    expect(await refusal(() => deleteEnquiryAction(form))).toBe("/signin");
    as((await signedInAs("agent")).cookie);
    expect(await refusal(() => deleteEnquiryAction(form))).toBe("/dashboard");
    expect(await enquiriesFrom(email)).toHaveLength(1);

    as((await signedInAs("admin")).cookie);
    await deleteEnquiryAction(form);
    expect(await enquiriesFrom(email)).toHaveLength(0);
  });
});

function askToUpload(pathname: string) {
  return photos.POST(
    new Request("http://localhost/api/photos", {
      method: "POST",
      body: JSON.stringify({
        type: "blob.generate-client-token",
        payload: { pathname, multipart: false, clientPayload: null },
      }),
    }),
  );
}

describe("the photo upload route, called for real", () => {
  // Signing is local, so a made-up store token is enough.
  const saved = process.env.BLOB_READ_WRITE_TOKEN;
  beforeEach(() => {
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_store_madeupsecret";
  });
  afterAll(() => {
    process.env.BLOB_READ_WRITE_TOKEN = saved ?? "";
  });

  test("signs an upload for staff only", async () => {
    as(null);
    expect(await refusal(() => askToUpload("listings/photo.jpg"))).toBe(
      "/signin",
    );

    as((await signedInAs("agent")).cookie);
    const response = await askToUpload("listings/photo.jpg");
    expect(response.status).toBe(200);
    expect(await response.json()).toHaveProperty("clientToken");
  });

  test("signs nothing outside the listings folder or with no store", async () => {
    as((await signedInAs("agent")).cookie);
    expect((await askToUpload("other/photo.jpg")).status).toBe(400);

    process.env.BLOB_READ_WRITE_TOKEN = "";
    expect((await askToUpload("listings/photo.jpg")).status).toBe(404);
  });
});

describe("route handler, called for real", () => {
  const handlers = Object.entries(route)
    .filter(([, value]) => typeof value === "function")
    .map(([method]) => method)
    .toSorted();

  const adminCall = (method: string, cookie: string | null, email: string) => {
    const headers = new Headers({
      "content-type": "application/json",
      origin: "http://localhost:3000",
      "x-forwarded-for": "198.51.100.200",
    });
    if (cookie) headers.set("cookie", cookie);
    return route[method](
      new Request("http://localhost:3000/api/auth/admin/create-user", {
        method,
        headers,
        body:
          method === "GET"
            ? undefined
            : JSON.stringify({
                name: "X",
                email,
                password: PASSWORD,
                role: "admin",
              }),
      }),
    );
  };

  for (const method of handlers) {
    test(`${method} to an admin endpoint is refused with no session and with an agent session`, async () => {
      const agent = await signedInAs("agent");
      const email = uniqueEmail("route");
      const before = await snapshot();

      const anonymous = await adminCall(method, null, email);
      const asAgent = await adminCall(method, agent.cookie, email);

      // POST reaches the endpoint. Other methods do not match it at all.
      const expected = method === "POST" ? [401, 403] : null;
      if (expected) {
        expect(anonymous.status).toBe(expected[0]);
        expect(asAgent.status).toBe(expected[1]);
      } else {
        expect(anonymous.status).toBeGreaterThanOrEqual(400);
        expect(asAgent.status).toBeGreaterThanOrEqual(400);
      }
      expect(await userByEmail(email)).toBeUndefined();
      expect(await snapshot()).toBe(before);
    });
  }

  const list = (cookie: string | null) =>
    route.GET(
      new Request("http://localhost:3000/api/auth/admin/list-users", {
        headers: cookie ? { cookie } : {},
      }),
    );

  test("GET admin/list-users is refused with no session and with an agent session", async () => {
    const agent = await signedInAs("agent");
    expect((await list(null)).status).toBe(401);
    expect((await list(agent.cookie)).status).toBe(403);
    const admin = await signedInAs("admin");
    expect((await list(admin.cookie)).status).toBe(200);
  });

  test("GET /ok is served", async () => {
    const health = await route.GET(
      new Request("http://localhost:3000/api/auth/ok"),
    );
    expect(health.status).toBe(200);
  });
});
