"use server";

import { getSession } from "@/lib/dal";
import { updateFavorites } from "@/lib/favorites";

// null when there is no session, so the browser's list stays as it is.
export async function updateFavoritesAction(
  changes: unknown,
): Promise<string[] | null> {
  const session = await getSession();
  return session ? updateFavorites(session.user.id, changes) : null;
}
