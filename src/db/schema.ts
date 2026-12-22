import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  text,
  bigint,
  timestamp,
  boolean,
  check,
  date,
  integer,
  point,
  index,
  jsonb,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

import type { Locale } from "@/i18n/config";
import type { EnquiryKind, PropertyType } from "@/lib/enquiry";
import type {
  Category,
  EnergyRating,
  Feature,
  ListingStatus,
  Operation,
} from "@/lib/listing";
import type { Network } from "@/lib/networks";

// What the public pages say about the agency. The table holds at most one row,
// which the first admin fills in.
export const company = pgTable(
  "company",
  {
    id: integer("id").primaryKey().default(1),
    name: text("name").notNull(),
    // URLs of the logo for light and for dark pages. Without one, the name.
    logo: text("logo"),
    logoDark: text("logo_dark"),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    // Digits only, with the country code. For listings whose agent has none.
    whatsapp: text("whatsapp"),
    address: text("address").notNull(),
    // The registered name. Without one, `name`.
    owner: text("owner"),
    taxId: text("tax_id"),
    agentRegistration: text("agent_registration"),
    complaintsBookUrl: text("complaints_book_url"),
    socials: jsonb("socials")
      .$type<Partial<Record<Network, string>>>()
      .default({})
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [check("company_single_row", sql`${table.id} = 1`)],
);

export type Company = Omit<typeof company.$inferSelect, "id" | "updatedAt">;

// The person a client contacts about a listing. It is a public profile, not a
// sign-in account: `user` holds those.
export const agent = pgTable("agent", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  // A path or URL. Without one, the site shows the initials.
  photo: text("photo"),
  phone: text("phone").notNull(),
  // Digits only, with the country code. Without one, the company's.
  whatsapp: text("whatsapp"),
  description: jsonb("description")
    .$type<Partial<Record<Locale, string>>>()
    .default({})
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Agent = typeof agent.$inferSelect;

export type AgentInput = Omit<Agent, "id" | "slug" | "createdAt" | "updatedAt">;

export const listing = pgTable("listing", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  // The code a client quotes when asking about the listing.
  reference: text("reference").notNull().unique(),
  name: text("name").notNull(),
  operation: text("operation").$type<Operation>().notNull(),
  status: text("status").$type<ListingStatus>().default("available").notNull(),
  address: text("address").notNull(),
  district: text("district").notNull(),
  city: text("city").notNull(),
  // x is the longitude and y the latitude, in degrees. Without one, the map of
  // the search leaves the listing out.
  position: point("position", { mode: "xy" }),
  // Per month for a rent.
  price: integer("price").notNull(),
  // What the owner or tenant also pays each month, in the same currency.
  fees: integer("fees"),
  // ISO 4217 code. Without one, site.currency.
  currency: text("currency"),
  beds: integer("beds").notNull(),
  baths: integer("baths").notNull(),
  // Square metres.
  area: integer("area").notNull(),
  // Paths or URLs. The first one is the cover.
  images: text("images").array().$type<[string, ...string[]]>().notNull(),
  categories: text("categories").array().$type<Category[]>().notNull(),
  // The page lists only these, so name only what the property has.
  features: text("features").array().$type<Feature[]>().default([]).notNull(),
  // Without one, the page describes the property from its facts.
  description: jsonb("description")
    .$type<Partial<Record<Locale, string>>>()
    .default({})
    .notNull(),
  // Without a certificate, both stay empty.
  energyConsumption: text("energy_consumption").$type<EnergyRating>(),
  energyEmissions: text("energy_emissions").$type<EnergyRating>(),
  // A path or URL of an image, like the photos.
  floorPlan: text("floor_plan"),
  // The address of a tour on another site, such as YouTube.
  video: text("video"),
  // Shown in the large places of the home page.
  featured: boolean("featured").default(false).notNull(),
  // Without one, the page shows the contacts of the site.
  agentId: text("agent_id").references(() => agent.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Listing = typeof listing.$inferSelect;

export const enquiry = pgTable(
  "enquiry",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    // Always set on a question. An owner may ask for a valuation without one.
    message: text("message"),
    kind: text("kind").$type<EnquiryKind>().default("question").notNull(),
    // The property an owner asks us to value.
    address: text("address"),
    propertyType: text("property_type").$type<PropertyType>(),
    area: integer("area"),
    // The listing's code, kept as text so it outlives the listing.
    reference: text("reference"),
    // The day the visitor would like to see the listing.
    visitDate: date("visit_date"),
    // A keyed hash of the visitor's address, for the hourly limit.
    sender: text("sender").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("enquiry_sender_idx").on(table.sender, table.createdAt),
    index("enquiry_created_idx").on(table.createdAt),
  ],
);

export type EnquiryInput = Pick<
  typeof enquiry.$inferSelect,
  | "kind"
  | "name"
  | "email"
  | "phone"
  | "message"
  | "reference"
  | "visitDate"
  | "address"
  | "propertyType"
  | "area"
>;

// What staff edit. The database owns the rest.
export type ListingInput = Omit<
  Listing,
  "id" | "slug" | "createdAt" | "updatedAt"
>;

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  role: text("role"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  mustChangePassword: boolean("must_change_password").default(false).notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const savedSearch = pgTable(
  "saved_search",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // The filters as the address of the properties page holds them.
    query: text("query").notNull(),
    // The language of the alert email.
    locale: text("locale").$type<Locale>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    // Alerts name only listings added after this.
    notifiedAt: timestamp("notified_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("saved_search_idx").on(table.userId, table.query)],
);

export const favorite = pgTable(
  "favorite",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.listingId] })],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));
