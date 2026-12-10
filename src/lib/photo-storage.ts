import "server-only";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

import { MAX_PHOTO_BYTES, PHOTO_FOLDER, PHOTO_TYPES } from "@/lib/photo";

// Photos go from the browser straight to Vercel Blob, because a function
// refuses a request body as large as a camera photo. This side only signs the
// upload. A site with no store keeps its photos under public/.

export const photoUploadsEnabled = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN);

// The caller checks who is asking.
export function signPhotoUpload(request: Request, body: HandleUploadBody) {
  return handleUpload({
    request,
    body,
    onBeforeGenerateToken: async (pathname) => {
      if (!pathname.startsWith(PHOTO_FOLDER)) throw new Error("Bad pathname");
      return {
        allowedContentTypes: Object.keys(PHOTO_TYPES),
        maximumSizeInBytes: MAX_PHOTO_BYTES,
        addRandomSuffix: true,
      };
    },
  });
}
