// What an enquiry can be. Client-safe.
export const ENQUIRY_KINDS = ["question", "valuation"] as const;
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];

// What an owner may ask us to value. Wider than the categories we list.
export const PROPERTY_TYPES = [
  "house",
  "apartment",
  "office",
  "land",
  "other",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
