export type ListingMedia = {
  kind: "video" | "tour";
  provider: string;
  /** The address of the provider's player. */
  src: string;
};

const ID = /^[\w-]+$/;

/**
 * The player for a video or tour link, or null when the page cannot play it.
 * Only addresses built here reach an iframe, never the link itself.
 */
export function listingMedia(link: string): ListingMedia | null {
  if (!URL.canParse(link)) return null;
  const { hostname, pathname, searchParams } = new URL(link);
  const parts = pathname.split("/").filter(Boolean);
  const last = parts.at(-1) ?? "";

  switch (hostname.replace(/^(www|m)\./, "")) {
    case "youtu.be":
    case "youtube.com":
    case "youtube-nocookie.com": {
      const id = searchParams.get("v") ?? youtubeId(hostname, parts);
      if (!id || !ID.test(id)) return null;
      return {
        kind: "video",
        provider: "YouTube",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      };
    }
    case "vimeo.com":
    case "player.vimeo.com": {
      const at = parts.findIndex((part) => /^\d+$/.test(part));
      if (at === -1) return null;
      // An unlisted video opens only with the key that follows its number.
      const key = searchParams.get("h") ?? parts[at + 1];
      const unlocked = key && ID.test(key) ? `&h=${key}` : "";
      return {
        kind: "video",
        provider: "Vimeo",
        src: `https://player.vimeo.com/video/${parts[at]}?autoplay=1&dnt=1${unlocked}`,
      };
    }
    case "my.matterport.com": {
      const id = searchParams.get("m");
      if (!id || !ID.test(id)) return null;
      return {
        kind: "tour",
        provider: "Matterport",
        src: `https://my.matterport.com/show/?m=${id}&play=1`,
      };
    }
    case "kuula.co": {
      if (!["share", "post"].includes(parts[0]) || parts.length < 2) {
        return null;
      }
      if (!ID.test(last)) return null;
      const collection = parts[1] === "collection" ? "collection/" : "";
      return {
        kind: "tour",
        provider: "Kuula",
        src: `https://kuula.co/share/${collection}${last}`,
      };
    }
    default:
      return null;
  }
}

function youtubeId(hostname: string, parts: string[]) {
  if (hostname === "youtu.be") return parts[0];
  return ["embed", "live", "shorts"].includes(parts[0]) ? parts[1] : undefined;
}
