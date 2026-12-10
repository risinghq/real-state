import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";

import { checkStaff } from "@/lib/access";
import { createStaff } from "@/lib/staff-commands";
import { listStaffPage } from "@/lib/staff-list";

import {
  auth,
  cookieFrom,
  createUserDirectly,
  headersFor,
  PASSWORD,
  post,
  sessionFor,
  signedInAs,
  uniqueEmail,
} from "./harness";

// Outside production, with no Resend key, mail is printed.
const printed: string[] = [];
const info = spyOn(console, "info");

beforeAll(() => {
  info.mockImplementation((message: string) => void printed.push(message));
});
afterAll(() => info.mockRestore());

let ip = 0;
function askForLink(email: string, locale = "en") {
  ip += 1;
  return post(
    "/sign-in/magic-link",
    { email, callbackURL: "/account", metadata: { locale } },
    { ip: `203.0.113.${ip}` },
  );
}

const lastLink = () => /https?:\/\/\S+/.exec(printed.at(-1) ?? "")?.[0];

async function visitorSession(email: string) {
  await askForLink(email);
  const response = await auth.handler(new Request(lastLink()!));
  return cookieFrom(response);
}

describe("visitor accounts", () => {
  test("an emailed link makes an account that is not staff", async () => {
    const email = uniqueEmail("visitor");
    const session = await sessionFor(await visitorSession(email));

    expect(session?.user.email).toBe(email);
    expect(session?.user.role).toBe("visitor");
    expect(checkStaff(session)).toEqual({ ok: false, redirect: "/signin" });
    const { users } = await listStaffPage(1000, 0);
    expect(users.map((user) => user.email)).not.toContain(email);
  });

  test("the link is written in the visitor's language", async () => {
    await askForLink(uniqueEmail("visitor"), "es");

    expect(printed.at(-1)).toContain("Tu enlace de acceso");
  });

  test("a staff address gets no link and the same answer", async () => {
    const { email } = await createUserDirectly("agent");
    const sent = printed.length;

    const response = await askForLink(email);

    expect(response.status).toBe(200);
    expect(printed.length).toBe(sent);
  });

  test("an admin can add staff on a visitor's address", async () => {
    const email = uniqueEmail("visitor");
    await visitorSession(email);
    const admin = await signedInAs("admin");

    const result = await createStaff(
      auth,
      { headers: headersFor(admin.cookie), userId: admin.id },
      { name: "Hired", email, password: PASSWORD, role: "agent" },
    );

    expect(result).toEqual({ ok: true });
    const { users } = await listStaffPage(1000, 0);
    expect(users.map((user) => user.email)).toContain(email);
  });
});
