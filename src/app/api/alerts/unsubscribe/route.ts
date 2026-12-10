// One-click unsubscribe (RFC 8058). Only POST changes anything, because mail
// scanners open links.
import { unsubscribe } from "@/lib/alerts";

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const done = await unsubscribe(token);
  return new Response(null, { status: done ? 200 : 400 });
}
