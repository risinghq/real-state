// The social networks a company can link to, in the order the footer shows.
export const networks = [
  "Facebook",
  "Instagram",
  "TikTok",
  "YouTube",
  "X",
] as const;
export type Network = (typeof networks)[number];
