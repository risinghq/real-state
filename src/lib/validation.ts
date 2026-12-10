import type { ErrorCode } from "@/lib/errors";
import {
  isRole,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type Role,
} from "@/lib/roles";

export type Parsed<T> =
  | { ok: true; value: T }
  | { ok: false; error: ErrorCode };

const fail = (error: ErrorCode): { ok: false; error: ErrorCode } => ({
  ok: false,
  error,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value: string) =>
  value.length <= 254 && EMAIL.test(value);

export function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function record(input: unknown): Record<string, unknown> | null {
  return isRecord(input) ? input : null;
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

function password(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value.length >= MIN_PASSWORD_LENGTH &&
    value.length <= MAX_PASSWORD_LENGTH
    ? value
    : null;
}

export function parseCreateStaff(input: unknown): Parsed<{
  name: string;
  email: string;
  password: string;
  role: Role;
}> {
  const data = record(input);
  if (!data) return fail("invalidInput");

  const name = text(data.name, 100);
  if (!name) return fail("invalidName");

  const email = text(data.email, 254)?.toLowerCase();
  if (!email || !isValidEmail(email)) return fail("invalidEmail");

  const pass = password(data.password);
  if (!pass) return fail("password");

  if (!isRole(data.role)) return fail("chooseRole");

  return { ok: true, value: { name, email, password: pass, role: data.role } };
}

export function parseUserId(input: unknown): Parsed<{ userId: string }> {
  const data = record(input);
  const userId = data ? text(data.userId, 64) : null;
  return userId ? { ok: true, value: { userId } } : fail("invalidUser");
}

export function parseSetRole(
  input: unknown,
): Parsed<{ userId: string; role: Role }> {
  const id = parseUserId(input);
  if (!id.ok) return id;
  const role = record(input)?.role;
  if (!isRole(role)) return fail("chooseRole");
  return { ok: true, value: { userId: id.value.userId, role } };
}

export function parseBan(
  input: unknown,
): Parsed<{ userId: string; reason?: string }> {
  const id = parseUserId(input);
  if (!id.ok) return id;
  const raw = record(input)?.reason;
  if (raw === undefined || raw === "")
    return { ok: true, value: { userId: id.value.userId } };
  const reason = text(raw, 200);
  if (!reason) return fail("reasonTooLong");
  return { ok: true, value: { userId: id.value.userId, reason } };
}

export function parseResetPassword(
  input: unknown,
): Parsed<{ userId: string; password: string }> {
  const id = parseUserId(input);
  if (!id.ok) return id;
  const pass = password(record(input)?.password);
  if (!pass) return fail("password");
  return { ok: true, value: { userId: id.value.userId, password: pass } };
}
