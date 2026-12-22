import type {
  AgentInput,
  Company,
  EnquiryInput,
  ListingInput,
} from "@/db/schema";
import { isTranslated } from "@/i18n/config";
import { PROPERTY_TYPES } from "@/lib/enquiry";
import type { ErrorCode } from "@/lib/errors";
import {
  CATEGORIES,
  ENERGY_RATINGS,
  FEATURES,
  MAX_DESCRIPTION_LENGTH,
  MAX_IMAGES,
  OPERATIONS,
  STATUSES,
} from "@/lib/listing";
import { networks } from "@/lib/networks";
import { PHOTO_HOST } from "@/lib/photo";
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

// Postgres integer.
const MAX_INTEGER = 2_147_483_647;
const MAX_ROOMS = 100;
// A file under public/. "//host/x" would load another site's image.
const LOCAL_PATH = /^\/(?!\/)\S+$/;
function isUploaded(address: string): boolean {
  if (/\s/.test(address) || !URL.canParse(address)) return false;
  const { protocol, hostname } = new URL(address);
  return protocol === "https:" && hostname.endsWith(`.${PHOTO_HOST}`);
}
const isPhotoAddress = (path: string | null): path is string =>
  path !== null && (LOCAL_PATH.test(path) || isUploaded(path));

function integer(value: unknown, min: number, max: number): number | null {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : null;
}

function oneOf<T extends string>(
  allowed: readonly T[],
  value: unknown,
): value is T {
  return allowed.some((item) => item === value);
}

function subset<T extends string>(
  allowed: readonly T[],
  value: unknown,
): T[] | null {
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => oneOf(allowed, item))) return null;
  return allowed.filter((item) => value.includes(item));
}

function images(value: unknown): ListingInput["images"] | null {
  if (!Array.isArray(value) || value.length > MAX_IMAGES) return null;
  const paths = value.map((item) => text(item, 2048));
  if (!paths.every(isPhotoAddress)) return null;
  const [cover, ...rest] = paths;
  return cover === undefined ? null : [cover, ...rest];
}

// One text per translated language; blank ones are left out.
function descriptions(value: unknown): ListingInput["description"] | null {
  const data = record(value);
  if (!data) return null;
  const result: ListingInput["description"] = {};
  for (const [locale, raw] of Object.entries(data)) {
    if (!isTranslated(locale) || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (trimmed.length > MAX_DESCRIPTION_LENGTH) return null;
    if (trimmed) result[locale] = trimmed;
  }
  return result;
}

// Blank means no certificate. Anything else outside the scale is undefined.
// A blank value is null and a wrong one is undefined.
function optional<T>(value: unknown, parse: (value: string) => T | undefined) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? parse(trimmed) : null;
}

const emailAddress = (value: string) =>
  value.length <= 254 && isValidEmail(value) ? value : undefined;

const webAddress = (value: string) =>
  value.length <= 500 &&
  URL.canParse(value) &&
  new URL(value).protocol === "https:"
    ? value
    : undefined;

// "-12.1211, -77.0297", latitude first, as map services copy it.
function coordinates(value: string) {
  const [, latitude, longitude] =
    /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(value) ?? [];
  const x = Number(longitude);
  const y = Number(latitude);
  return Math.abs(x) <= 180 && Math.abs(y) <= 90 ? { x, y } : undefined;
}

const DAY = 24 * 60 * 60 * 1000;

// "2027-01-31". Yesterday passes, since it is still today in some time zones.
function visitDay(value: string) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(value) : NaN;
  // Date.parse moves 31 February into March.
  return time > Date.now() - 2 * DAY &&
    new Date(time).toISOString().startsWith(value)
    ? value
    : undefined;
}

function energyRating(value: unknown) {
  if (value === "") return null;
  return oneOf(ENERGY_RATINGS, value) ? value : undefined;
}

export function parseListing(input: unknown): Parsed<ListingInput> {
  const data = record(input);
  if (!data) return fail("invalidInput");

  const name = text(data.name, 100);
  if (!name) return fail("invalidName");
  const reference = text(data.reference, 40);
  if (!reference) return fail("invalidReference");

  const { operation, status, featured } = data;
  if (!oneOf(OPERATIONS, operation) || !oneOf(STATUSES, status)) {
    return fail("invalidInput");
  }
  if (typeof featured !== "boolean") return fail("invalidInput");

  const address = text(data.address, 200);
  const district = text(data.district, 100);
  const city = text(data.city, 100);
  if (!address || !district || !city) return fail("invalidAddress");

  const position = optional(data.position, coordinates);
  if (position === undefined) return fail("invalidPosition");

  const price = integer(data.price, 1, MAX_INTEGER);
  const beds = integer(data.beds, 0, MAX_ROOMS);
  const baths = integer(data.baths, 0, MAX_ROOMS);
  const area = integer(data.area, 1, MAX_INTEGER);
  if (price === null || beds === null || baths === null || area === null) {
    return fail("invalidNumber");
  }

  const fees = data.fees === null ? null : integer(data.fees, 1, MAX_INTEGER);
  if (fees === null && data.fees !== null) return fail("invalidFees");

  if (typeof data.currency !== "string") return fail("invalidCurrency");
  const currency = data.currency.trim().toUpperCase() || null;
  if (currency && !/^[A-Z]{3}$/.test(currency)) return fail("invalidCurrency");

  const categories = subset(CATEGORIES, data.categories);
  const features = subset(FEATURES, data.features);
  if (!categories || !features) return fail("invalidInput");

  const energyConsumption = energyRating(data.energyConsumption);
  const energyEmissions = energyRating(data.energyEmissions);
  if (energyConsumption === undefined || energyEmissions === undefined) {
    return fail("invalidInput");
  }

  if (typeof data.agentId !== "string") return fail("invalidInput");
  const agentId = data.agentId.trim() || null;
  if (agentId && agentId.length > 64) return fail("agentGone");

  const paths = images(data.images);
  if (!paths) return fail("invalidImages");
  const floorPlan = optional(data.floorPlan, (path) =>
    isPhotoAddress(path) ? path : undefined,
  );
  if (floorPlan === undefined) return fail("invalidPhoto");
  const video = optional(data.video, webAddress);
  if (video === undefined) return fail("invalidVideo");
  const description = descriptions(data.description);
  if (!description) return fail("invalidDescription");

  return {
    ok: true,
    value: {
      name,
      reference,
      operation,
      status,
      featured,
      address,
      district,
      city,
      position,
      price,
      fees,
      currency,
      beds,
      baths,
      area,
      categories,
      features,
      energyConsumption,
      energyEmissions,
      agentId,
      images: paths,
      floorPlan,
      video,
      description,
    },
  };
}

const PHONE = /^\+?[\d\s().-]{6,30}$/;
// The digits of an international number, as wa.me wants them.
const WHATSAPP = /^[1-9]\d{7,14}$/;
function whatsappNumber(value: string) {
  const digits = value.replace(/[\s().+-]/g, "");
  return WHATSAPP.test(digits) ? digits : undefined;
}

export function parseAgent(input: unknown): Parsed<AgentInput> {
  const data = record(input);
  if (!data) return fail("invalidInput");
  if (typeof data.whatsapp !== "string" || typeof data.photo !== "string") {
    return fail("invalidInput");
  }

  const name = text(data.name, 100);
  if (!name) return fail("invalidName");
  const phone = text(data.phone, 30);
  if (!phone || !PHONE.test(phone)) return fail("invalidPhone");
  const whatsapp = optional(data.whatsapp, whatsappNumber);
  if (whatsapp === undefined) return fail("invalidWhatsapp");
  const photo = data.photo.trim() || null;
  if (photo && !isPhotoAddress(photo)) return fail("invalidPhoto");
  const description = descriptions(data.description);
  if (!description) return fail("invalidDescription");

  return { ok: true, value: { name, phone, whatsapp, photo, description } };
}

const photoAddress = (value: string) =>
  isPhotoAddress(value) ? value : undefined;
const shortText = (value: string) => (value.length <= 200 ? value : undefined);

// Blank links are left out.
function socialLinks(value: unknown): Company["socials"] | null {
  const data = record(value);
  if (!data) return null;
  const links: Company["socials"] = {};
  for (const network of networks) {
    const link = optional(data[network] ?? "", webAddress);
    if (link === undefined) return null;
    if (link) links[network] = link;
  }
  return links;
}

export function parseCompany(input: unknown): Parsed<Company> {
  const data = record(input);
  if (!data) return fail("invalidInput");

  const name = text(data.name, 100);
  if (!name) return fail("invalidName");
  const phone = text(data.phone, 30);
  if (!phone || !PHONE.test(phone)) return fail("invalidPhone");
  const email = text(data.email, 254);
  if (!email || !isValidEmail(email)) return fail("invalidEmail");
  const whatsapp = optional(data.whatsapp, whatsappNumber);
  if (whatsapp === undefined) return fail("invalidWhatsapp");
  const address = text(data.address, 200);
  if (!address) return fail("invalidOffice");

  const logo = optional(data.logo, photoAddress);
  const logoDark = optional(data.logoDark, photoAddress);
  if (logo === undefined || logoDark === undefined) return fail("invalidPhoto");

  const owner = optional(data.owner, shortText);
  const taxId = optional(data.taxId, shortText);
  const agentRegistration = optional(data.agentRegistration, shortText);
  if (
    owner === undefined ||
    taxId === undefined ||
    agentRegistration === undefined
  ) {
    return fail("invalidInput");
  }

  const complaintsBookUrl = optional(data.complaintsBookUrl, webAddress);
  const socials = socialLinks(data.socials);
  if (complaintsBookUrl === undefined || !socials) return fail("invalidLink");

  return {
    ok: true,
    value: {
      name,
      phone,
      email,
      whatsapp,
      address,
      logo,
      logoDark,
      owner,
      taxId,
      agentRegistration,
      complaintsBookUrl,
      socials,
    },
  };
}

export function parseEnquiry(input: unknown): Parsed<EnquiryInput> {
  const data = record(input);
  if (!data) return fail("invalidInput");

  const name = text(data.name, 100);
  if (!name) return fail("invalidName");
  const email = optional(data.email ?? "", emailAddress);
  if (email === undefined) return fail("invalidEmail");
  const phone = text(data.phone, 30);
  if (!phone || !PHONE.test(phone)) return fail("invalidPhone");
  const message = text(data.message, 2000);
  if (!message && (data.kind !== "valuation" || data.message)) {
    return fail("invalidMessage");
  }
  const sender = { name, email, phone, message };

  if (data.kind !== "valuation") {
    const reference = text(data.reference, 40);
    const visitDate = optional(data.visitDate ?? "", visitDay);
    if (visitDate === undefined) return fail("invalidVisit");
    return {
      ok: true,
      value: {
        ...sender,
        kind: "question",
        reference,
        visitDate,
        address: null,
        propertyType: null,
        area: null,
      },
    };
  }

  const address = text(data.address, 200);
  if (!address) return fail("invalidAddress");
  if (!oneOf(PROPERTY_TYPES, data.propertyType)) return fail("invalidInput");
  const area = data.area ? integer(Number(data.area), 1, 1_000_000) : null;
  if (data.area && area === null) return fail("invalidNumber");
  return {
    ok: true,
    value: {
      ...sender,
      kind: "valuation",
      reference: null,
      visitDate: null,
      address,
      propertyType: data.propertyType,
      area,
    },
  };
}

export function parseEnquiryId(input: unknown): Parsed<{ id: string }> {
  const data = record(input);
  const id = data ? text(data.id, 64) : null;
  return id ? { ok: true, value: { id } } : fail("invalidInput");
}

export function parseListingId(input: unknown): Parsed<{ id: string }> {
  const data = record(input);
  const id = data ? text(data.id, 64) : null;
  return id ? { ok: true, value: { id } } : fail("listingGone");
}

export function parseAgentId(input: unknown): Parsed<{ id: string }> {
  const data = record(input);
  const id = data ? text(data.id, 64) : null;
  return id ? { ok: true, value: { id } } : fail("agentGone");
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
