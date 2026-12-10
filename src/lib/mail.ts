// Mail goes through Resend's HTTP API. Without a key and a sender, production
// has no mail, and the features that need it (visitor accounts) are hidden.
// Elsewhere the message is printed, so sign-in links work in development.
import type { Env } from "@/lib/env";

export type Mail = {
  to: string;
  subject: string;
  text: string;
  headers?: Record<string, string>;
};

export type SendMail = (mail: Mail) => Promise<void>;

export function mailSender(env: Env = process.env): SendMail | null {
  const key = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();

  if (!key || !from) {
    if (env.NODE_ENV === "production") return null;
    return async ({ to, subject, text }) => {
      console.info(`Mail to ${to}: ${subject}\n${text}`);
    };
  }

  // The end-to-end tests point this at a local server.
  const base = env.RESEND_BASE_URL?.trim() || "https://api.resend.com";
  return async (mail) => {
    const post = () =>
      fetch(`${base}/emails`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ from, ...mail }),
      });
    let response = await post();
    // Resend limits requests per second, which a run of alerts can reach.
    if (response.status === 429) {
      const seconds = Number(response.headers.get("retry-after")) || 1;
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      response = await post();
    }
    if (!response.ok) {
      throw new Error(`Resend refused the mail: ${response.status}`);
    }
  };
}

export const accountsEnabled = () => mailSender() !== null;
