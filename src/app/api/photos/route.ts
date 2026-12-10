import type { HandleUploadBody } from "@vercel/blob/client";

import { requireStaff } from "@/lib/dal";
import { photoUploadsEnabled, signPhotoUpload } from "@/lib/photo-storage";
import { isRecord } from "@/lib/validation";

const isUploadRequest = (body: unknown): body is HandleUploadBody =>
  isRecord(body) &&
  body.type === "blob.generate-client-token" &&
  isRecord(body.payload) &&
  typeof body.payload.pathname === "string";

export async function POST(request: Request) {
  await requireStaff();
  if (!photoUploadsEnabled()) return new Response(null, { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  if (!isUploadRequest(body)) return new Response(null, { status: 400 });

  try {
    return Response.json(await signPhotoUpload(request, body));
  } catch (error) {
    console.error("Photo upload refused", error);
    return new Response(null, { status: 400 });
  }
}
