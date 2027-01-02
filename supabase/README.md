# Supabase — Velvet Pixie Cattery

## 1. Create the project

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough to start).
2. Project Settings → API: copy the project URL, the `anon` key and the `service_role` key into
   `.env.local` (see `.env.example`).

## 2. Apply the schema

Paste `supabase/schema.sql` into the SQL editor and run it, or use the CLI:

```bash
supabase link --project-ref <ref>
supabase db execute --file supabase/schema.sql
```

It creates: `staff`, `cats`, `litters`, `kittens`, `applications`, `reviews`, `care_guides`, `contracts`, the
`is_staff()` helper, all RLS policies, both storage buckets and the `updated_at` trigger.

## 3. Grant yourself admin

Create the login in Authentication → Users (or through `/account/register`), then run this in the SQL
editor with your own address. It copies the id from `auth.users`, so there is no UUID to paste:

```sql
insert into public.staff (user_id, email)
select id, email from auth.users
where email = 'you@example.com'
on conflict (user_id) do update set email = excluded.email;
```

Check what the desk will see:

```sql
select s.user_id, s.email, u.email as auth_email, u.email_confirmed_at
from public.staff s
join auth.users u on u.id = s.user_id;
```

There are **no roles**, deliberately: a row in `public.staff` *is* the admin grant, and this cattery
has one desk. A `role` column would be a second permission system to keep in sync with `is_staff()`
for no gain. Add one only if a second person ever needs the desk with fewer rights than you.

If `/admin` still says the account is not on the staff list, the panel now prints your user id and
the exact insert statement. The other way in is `STAFF_EMAILS=you@example.com` in the deployment's
environment variables, then redeploy — that address always opens the desk.

Nothing is writable without staff access — the service-role key bypasses RLS, a logged-in browser
session does not.

## 4. Auth settings the site depends on

- Authentication → Providers → Email: **Confirm email ON**. Applications, enquiries and reviews
  refuse to send from an unconfirmed address, and `/account/register` collects name, location and
  terms acceptance before the account exists.
- Authentication → URL Configuration: Site URL is the live domain, and `<domain>/auth/confirm` is in
  Redirect URLs. `NEXT_PUBLIC_SITE_URL` on the deployment must be that same domain, or the
  confirmation link in the email points at localhost.
- Registration details are stored as user metadata on the auth user — `full_name`, `location`,
  `terms_version`, `terms_accepted_at` — so no extra table is needed to accept terms.

## 5. Import records

There is no seed file in this repository, deliberately: staging rows written by hand (invented names,
birthdates, echocardiogram results, adopter quotes) must never reach a deployed database. Add records
through the Supabase table editor or the admin surface, and only real, verified ones.

While Supabase is unconfigured, `src/lib/cms.ts` falls back to `src/data/`, so the site renders either
way. If you want local staging rows for development, keep them in `supabase/seed.sql` — that path is
gitignored.

## 6. Row-level security summary

| Table          | anon                        | authenticated           |
| -------------- | --------------------------- | ----------------------- |
| `cats`         | read                        | full, if `is_staff()`   |
| `litters`      | read                        | full, if `is_staff()`   |
| `kittens`      | read                        | full, if `is_staff()`   |
| `reviews`      | read published, insert own  | full, if `is_staff()`   |
| `care_guides`  | read published              | full, if `is_staff()`   |
| `contracts`    | read published only         | full, if `is_staff()`   |
| `applications` | insert only                 | read/update if `is_staff()` |
| `staff`        | none                        | read if `is_staff()`    |

`applications` is deliberately write-only for the public: the API route inserts and the breeder
reads, but no browser can enumerate applicants.

## 7. Storage

`cat-media` and `health-pdfs` are public-read, staff-write. **Health PDFs are public by product
decision**: anyone with the URL can read a screening report. If that stops being acceptable, flip the
bucket to private and serve signed URLs from a server component — the `cats.health_pdf_url` column
would then hold a storage path rather than a public URL.

## 8. Email and forms

Supabase stores; it does not send. Applications go out through Formspree (always, when configured)
and Resend (confirmation to the applicant, notification to `adoptions@velvetpixiecattery.com`).
See `../docs/PHASE-01-FOUNDATION.md` § Phase 4.
