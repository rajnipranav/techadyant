# Careers hub database

A Supabase project of its own, separate from Labs. Until it is set up, the
careers pages show their empty state and the sign-up form says it is not open.

## Set-up

1. Create a new Supabase project (region: Mumbai, ap-south-1).
2. Run the files in `migrations/` in name order (SQL editor, or `supabase db push`).
   Leave the exposed API schema as `public` only: never expose `admin` or `private`.
3. In Cloudflare Pages, Settings, Environment variables, add:
   - `CAREERS_SUPABASE_URL`
   - `CAREERS_SUPABASE_ANON_KEY` (public key)
   - `CAREERS_SUPABASE_SERVICE_KEY` (secret; store it encrypted)
   `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` are already used by the enquiry form.
4. Create the mailbox or alias `careershub@techadyant.com`, and confirm in Resend
   that `techadyant.com` is a verified sending domain.
5. Redeploy, then send one test sign-up and check the unsubscribe page.

## Publishing an item

Insert it as `draft`, link at least one lab area, then set `status` to
`published`. The database refuses to publish without a lab area, and refuses any
item without a source link. Closed opportunities drop off the site by date.

## Not built yet

- Sending the weekly digest. `functions/_lib/digest.js` has the email and a send
  function, but nothing calls it.
- Email confirmation of new sign-ups (double opt-in).
- Deleting unsubscribed people after 12 months (the privacy notice promises it).
- An admin screen. Content is entered in the Supabase table editor.
