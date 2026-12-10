import { APIError } from "better-auth";

import type { Auth } from "@/lib/auth";
import type { ErrorCode } from "@/lib/errors";
import { isRole } from "@/lib/roles";
import {
  parseBan,
  parseCreateStaff,
  parseResetPassword,
  parseSetRole,
  parseUserId,
} from "@/lib/validation";

export type CommandResult = { ok: true } | { ok: false; error: ErrorCode };
export type Caller = { headers: Headers; userId: string };

async function run(operation: () => Promise<unknown>): Promise<CommandResult> {
  try {
    await operation();
    return { ok: true };
  } catch (error) {
    if (error instanceof APIError) {
      const taken =
        error.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL";
      return { ok: false, error: taken ? "emailTaken" : "refused" };
    }
    console.error("Staff command failed", error);
    return { ok: false, error: "failed" };
  }
}

export async function createStaff(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseCreateStaff(input);
  if (!parsed.ok) return parsed;

  return run(async () => {
    // A visitor account on this address would make it "taken", and the staff
    // list does not show visitors. The staff account replaces it.
    const context = await auth.$context;
    const found = await context.internalAdapter.findUserByEmail(
      parsed.value.email,
    );
    if (found && !("role" in found.user && isRole(found.user.role))) {
      await auth.api.removeUser({
        headers: caller.headers,
        body: { userId: found.user.id },
      });
    }
    await auth.api.createUser({ headers: caller.headers, body: parsed.value });
  });
}

export async function setStaffRole(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseSetRole(input);
  if (!parsed.ok) return parsed;
  if (parsed.value.userId === caller.userId) {
    return { ok: false, error: "ownRole" };
  }

  return run(() =>
    auth.api.setRole({ headers: caller.headers, body: parsed.value }),
  );
}

export async function banStaff(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseBan(input);
  if (!parsed.ok) return parsed;
  if (parsed.value.userId === caller.userId) {
    return { ok: false, error: "banSelf" };
  }

  return run(() =>
    auth.api.banUser({
      headers: caller.headers,
      body: { userId: parsed.value.userId, banReason: parsed.value.reason },
    }),
  );
}

export async function unbanStaff(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseUserId(input);
  if (!parsed.ok) return parsed;

  return run(() =>
    auth.api.unbanUser({ headers: caller.headers, body: parsed.value }),
  );
}

export async function revokeStaffSessions(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseUserId(input);
  if (!parsed.ok) return parsed;
  if (parsed.value.userId === caller.userId) {
    return { ok: false, error: "ownSessions" };
  }

  return run(() =>
    auth.api.revokeUserSessions({
      headers: caller.headers,
      body: parsed.value,
    }),
  );
}

export async function resetStaffPassword(
  auth: Auth,
  caller: Caller,
  input: unknown,
): Promise<CommandResult> {
  const parsed = parseResetPassword(input);
  if (!parsed.ok) return parsed;
  if (parsed.value.userId === caller.userId) {
    return { ok: false, error: "ownPassword" };
  }

  return run(() =>
    auth.api.setUserPassword({
      headers: caller.headers,
      body: { userId: parsed.value.userId, newPassword: parsed.value.password },
    }),
  );
}
