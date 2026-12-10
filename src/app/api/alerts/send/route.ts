// The daily cron job of vercel.json. Vercel sends CRON_SECRET with it.
import { sendAlerts } from "@/lib/alerts";
import { mailSender } from "@/lib/mail";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const send = mailSender();
  if (!send) return Response.json({ sent: 0, failed: 0 });
  return Response.json(await sendAlerts(send));
}
