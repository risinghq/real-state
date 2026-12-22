# Enquiries

Sign in and open `/dashboard/enquiries` to read what visitors sent.

Visitors send a question from a listing page or the contact page. One sent from
a listing carries its reference. Owners ask for a valuation on `/sell`: it
carries the address, the property type and an optional area, and the list labels
it. Admins and agents read enquiries. Only an admin deletes one.

A name and a phone number are required. The email is optional.

The dashboard shows the latest 200, newest first. Older ones stay in the
`enquiry` table. The site sends no email, so check the page for new ones.

## Limits

One address can send five enquiries an hour. The table stores a keyed hash of
the address, not the address. A hidden field catches simple bots: an enquiry
that fills it is dropped.

## WhatsApp

A listing page shows a WhatsApp button that opens a chat with a message naming
the listing and its reference. It uses the agent's number, or the one in the
[company details](customization.md#company-details). With neither, the button is
hidden.
