import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import type { ShareCard } from "@/lib/listing-share";
import { SHARE_IMAGE_SIZE } from "@/lib/metadata";
import { site } from "@/site.config";

const PHOTO = { width: 660, height: SHARE_IMAGE_SIZE.height };

const fonts = Promise.all([
  readFile(join(process.cwd(), "src/assets/fonts/BricolageGrotesque-400.ttf")),
  readFile(join(process.cwd(), "src/assets/fonts/BricolageGrotesque-600.ttf")),
]);

async function readPhoto(path: string): Promise<Buffer> {
  if (path.startsWith("/")) {
    return readFile(join(process.cwd(), "public", path));
  }
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

// The image renderer reads JPEG but not every photo type a listing accepts. A
// photo that cannot be read leaves the card without one.
async function photoData(path: string): Promise<string | undefined> {
  try {
    const photo = await sharp(await readPhoto(path))
      .rotate()
      .resize({ ...PHOTO, fit: "cover" })
      .jpeg({ quality: 90 })
      .toBuffer();
    return `data:image/jpeg;base64,${photo.toString("base64")}`;
  } catch (error) {
    console.error("The share image has no photo.", error);
    return undefined;
  }
}

function Card({ card, photo }: { card: ShareCard; photo?: string }) {
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#172023",
        color: "#ffffff",
        fontFamily: "Bricolage Grotesque",
      }}
    >
      {photo && (
        <div
          style={{
            ...PHOTO,
            display: "flex",
            flexShrink: 0,
            backgroundImage: `url(${photo})`,
          }}
        />
      )}
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 48,
        }}
      >
        <div style={{ display: "flex", fontSize: 32, fontWeight: 600 }}>
          {site.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {card.label && (
            <div style={{ display: "flex", fontSize: 28, color: "#07be8a" }}>
              {card.label}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: 56,
              fontWeight: 600,
              lineHeight: 1.1,
            }}
          >
            {card.heading}
          </div>
          {card.title && (
            <div
              style={{
                display: "block",
                marginTop: 20,
                fontSize: 34,
                lineHeight: 1.2,
                lineClamp: 2,
              }}
            >
              {card.title}
            </div>
          )}
          <div
            style={{
              display: "block",
              marginTop: 10,
              fontSize: 28,
              lineHeight: 1.3,
              lineClamp: 3,
              color: "#c5cbcd",
            }}
          >
            {card.text}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 28 }}>
          {card.facts.map((fact) => (
            <div key={fact} style={{ display: "flex", marginTop: 6 }}>
              {fact}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// JPEG, because some chat apps ignore the much larger PNG.
export async function shareImage(card: ShareCard): Promise<Response> {
  const [regular, semibold] = await fonts;
  const photo = card.photo && (await photoData(card.photo));
  const png = new ImageResponse(
    <Card card={card} photo={photo || undefined} />,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: "Bricolage Grotesque", data: regular, weight: 400 },
        { name: "Bricolage Grotesque", data: semibold, weight: 600 },
      ],
    },
  );
  const jpeg = await sharp(await png.arrayBuffer())
    .jpeg({ quality: 85 })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg" },
  });
}
