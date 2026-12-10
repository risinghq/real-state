import { upload } from "@vercel/blob/client";

import { PHOTO_FOLDER, PHOTO_TYPES } from "@/lib/photo";

// Runs in the browser and returns the photo's public address.
export async function uploadPhoto(file: File) {
  const extension = Object.entries(PHOTO_TYPES).find(
    ([type]) => type === file.type,
  )?.[1];
  if (!extension) throw new Error(`Unsupported photo type: ${file.type}`);
  const blob = await upload(`${PHOTO_FOLDER}photo.${extension}`, file, {
    access: "public",
    contentType: file.type,
    handleUploadUrl: "/api/photos",
  });
  return blob.url;
}
