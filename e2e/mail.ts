// A stand-in for Resend that keeps what the app sends.
import { createServer } from "node:http";

export const mailPort = 3199;

export type Sent = { to: string; subject: string; text: string };

export async function startMailbox() {
  const sent: Sent[] = [];
  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      const mail: Sent = JSON.parse(body);
      sent.push(mail);
      response.end("{}");
    });
  });
  await new Promise<void>((resolve) => server.listen(mailPort, resolve));
  return {
    sent,
    // The last link in the newest mail to this address.
    link: (to: string) =>
      sent
        .findLast((mail) => mail.to === to)
        ?.text.match(/https?:\/\/\S+/g)
        ?.at(-1),
    close: () => server.close(),
  };
}
