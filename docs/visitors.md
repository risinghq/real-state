# Visitor accounts

Set `RESEND_API_KEY`, `EMAIL_FROM` and `CRON_SECRET`
([configuration](configuration.md#email)), then deploy. Visitors then get
`/account`. In development, without a Resend key, the server prints each email
to its log instead.

## Sign in

A visitor types an email address and receives a link. The link works once and
expires in 15 minutes. The first sign-in creates the account, with no password.
A staff or banned address receives no link.

## Saved searches and alerts

A visitor filters `/properties` and chooses "Save this search". Each visitor
keeps up to 10. The order of the list is not saved.

Once a day [`vercel.json`](../vercel.json) calls `/api/alerts/send`, which sends
one email per visitor with the available listings added since the last one that
match their searches. The email is in the language the search was saved in. An
email that Resend refuses is sent again the next day.

Outside Vercel, call the route yourself:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://example.com/api/alerts/send
```

Every email has an unsubscribe link, which deletes the visitor's saved searches.
The code is [`src/lib/alerts.ts`](../src/lib/alerts.ts).

## Favorites

A signed-in visitor's favorites are kept in the account. The first sign-in adds
the ones the browser already had. Signing out removes the list from the browser.
