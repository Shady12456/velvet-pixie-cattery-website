<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project notes — Velvet Pixie Cattery

Marketing site for a TICA/CFA Devon Rex & Sphynx cattery. Next.js App Router + TypeScript +
Tailwind v4, ISR-prerendered with dynamic admin and form pages, deployed to Vercel. Phase-by-phase
build; the running record lives in `docs/PHASE-01-FOUNDATION.md` — read it before starting any new
phase.

### Commands

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` (`eslint .`), `npm run typecheck` (`tsc --noEmit`)

### Conventions

- Design tokens live only in `src/app/globals.css` (`@theme`): `ivory`, `alabaster`, `espresso`,
  `espresso-soft`, `espresso-muted`, `plum`, `plum-deep`, `champagne`, `stone`, `stone-deep`.
  Never hardcode hex values in components.
- Layout utilities: `.shell`, `.eyebrow`, `.display-1/2/3`, `.lead`, `.card`, `.link-underline`,
  `.rule`, `.hairline`.
- Brand, nav, emails, placeholders and sitemap routes are defined in `src/lib/site.ts`. Add a new
  public route to `routes` there, not in `sitemap.ts`.
- Brand assets live in `public/brand/`, photography slots in `public/images/`, and downloadable
  documents in `public/documents/`. Never ship stock photos, invented cat names or invented
  testimonials — empty slots stay visibly labelled as slots.
- Colour system (Phase 2.6): five washes — `blush`, `sage`, `sand`, `mauve`, `plum-deep` — each
  with a matching ink (`rose-ink`, `sage-ink`, `gold-ink`, `mauve-ink`, `champagne-light`). Page
  heroes pick one via `<PageIntro tone="...">`; do not hand-roll a hero background.
- Reveal animations are hidden only under `html.js`, added by the inline script in the root layout,
  so no-JS visitors still see every section.
- Type and contrast rules (Phase 2.5): all font sizes are rem, never px — `html[data-text-scale]`
  only scales rem. Nothing below 0.8125rem (13px); body copy 1.0625rem. `text-champagne` is
  decorative only; gold text on light surfaces uses `text-gold-ink`. No opacity modifiers on body
  text (`/70`, `/60`); the floor on dark is `text-ivory/80`.
- The logo lives in `public/brand/` (`velvet-pixie-logo.png` full, `velvet-pixie-mark.png` cropped
  head for the header/footer). The header keeps a text wordmark next to the mark for legibility.
- Every page's metadata goes through `createMetadata()` in `src/lib/seo.ts` (returns
  `title: { absolute }` to avoid a doubled brand suffix).
- Copy rules: this is not an e-commerce site. Use Reserve / Apply / Adoption Application /
  Waitlist. Never Buy, Shop, Add to Cart, Checkout, or price-per-item language.
- Placeholder media only: `<MediaFrame>` labelled frames, never stock or AI cat photos. Pass an
  `image` (`src`, `alt`, `width`, `height`, optional `sizes` and `focus`) to `MediaFrame` to render
  real photography; it fills the same `aspect` frame as the placeholder (`focus` is the
  `object-position`, so a tall portrait keeps its head in shot) and the plate stays for slots with
  no photo. Cropping to one frame is what keeps cards in a row on a common baseline.
- The homepage breed cards use the owner's two breed photographs from `public/images/breeds/`
  (`devon-rex.webp`, `sphynx.webp`), watermarked like the parent photos. The paths live on the
  `Breed` records in `src/lib/content.ts`, not in the component.
- The same two files are the breed's face everywhere a breed is named: the "Choose by breed" cards
  and the guide covers on `/care-guides`, and the portrait in a guide's hero. Do not swap those for a
  parent's photo — a visitor follows one picture from the breed card to the guide.
- The cattery is run by the owner's family, and the copy says so (homepage `CatteryIntro`,
  `siteConfig.description`, hero lead) — one person carrying it alone is exactly what the site
  argues against. Keep that framing when editing those paragraphs.

### Data layer (Phase 3) and the Supabase seam (Phase 4)

- **Pages never import raw arrays.** Server components call the async selectors in `src/lib/cms.ts`
  (`getCats`, `getCat`, `getLitters`, `getNurseryLitters`, `getArchivedLitters`, `getKitten`,
  `getPublishedReviews`, `getArticles`, `getArticle`, `getAvailableKittenCount`, `parentsFor`). Each is
  `cache()`d and falls back to `src/data/` when Supabase is unconfigured or a query fails.
- `src/lib/supabase/` owns the database: `client.ts` (anon + service-role clients), `queries.ts`
  (returns `null` on failure, never throws), `mappers.ts` (row → domain type), `markdown.ts`
  (`content_mdx` subset → `ArticleSection[]`).
- Pure helpers can still come from `@/data`: `formatDate`, `ageFrom`, `breedLabels`, `roleLabels`,
  status labels, and types. `litterParents`/`reviewsForLitter` are mock-only — pages compute parents
  from `getCats()` and pass them into `LitterBlock`, which no longer looks anything up itself.
- `litters.ts` and `reviews.ts` still hold **staging records** — invented kitten names, dates and
  adopter quotes. They may not ship as real content, and there is no SQL seed in the repo —
  `supabase/seed.sql` is gitignored so staging rows can never be committed. The cats in `cats.ts`
  are real records (see below).
- `LitterStatus` gained `planned`; a planned litter renders nowhere yet by design.
- Reviews: public reads are RLS-limited to `status = 'published'`, so the UI must not display counts of
  pending reviews. Submissions POST to `/api/reviews` and land as `pending`.

### Forms and integrations (Phase 4)

- Three POST routes: `/api/applications`, `/api/enquiries`, `/api/reviews`. All zod-validate, all run
  on the node runtime, all throttled per IP via `src/lib/rate-limit.ts`, all carry a `website` honeypot
  that must be accepted by the schema and rejected in the route.
- **Never report success for a submission nothing received.** If no channel accepts it the route returns
  503 with a mailto fallback and the form shows an error banner. Partial delivery returns 200 plus the
  list of channels that worked.
- Delivery channels, in order: Supabase insert (service role when available, else the anon insert
  policy), Formspree (`FORMSPREE_FORM_ID`), Resend (`RESEND_API_KEY`, REST — no SDK). Email templates
  live in `src/lib/email/templates.ts` and send both `html` and `text`; applicant forms use
  `adoptions@` as the sending identity and `hello@` for enquiries.
- Secrets stay in `.env.local` (gitignored). `.env.example` is the contract — add any new key there.
- Client forms are the only `"use client"` components under `src/components/forms/`; they own their own
  `idle | submitting | success | error` state and map `errors: { field: message }` to the field.

### Repo layout additions

- `supabase/schema.sql` (tables, RLS, buckets, triggers) and `supabase/README.md` (setup, staff row,
  RLS table). No seed data is committed; `supabase/seed.sql` is gitignored for local use only.
- `src/lib/forms|email|validation|rate-limit|applications|formspree.ts` hold the delivery pipeline.
- Location is New Jersey, and nothing more specific is claimed: `siteConfig.location` carries
  `region: "New Jersey"` / `regionCode: "NJ"` with no township, surfaced in the footer, `/contact`,
  the breeding-rights venue, the contract and the JSON-LD `PostalAddress`.
- **One social account.** `siteConfig.socials` holds TikTok only. Facebook and Instagram entries were
  removed, so the footer buttons, `sameAs` arrays and the FAQ scam warnings all agree: any profile
  on another platform using the cattery name is an impostor. WhatsApp is mentioned in copy (existing
  adopters only) but has no link because no number is published — do not invent one.
- **The six parent cats keep their original roster records.** `src/data/cats.ts` carries the
  supplied photos (`public/images/cats/`, each watermarked with the cattery domain) and the roster
  names, pedigrees and screening entries that were there before the generic "Devon king / queen"
  pass. The owner's photo set is one Devon sire, one Devon dam and two Sphynx sires, so the restored
  second Devon king (Merrick, `obsidian-meridian`) was realigned to Sphynx to match his photos —
  check the breed on that record if you touch it. Those entries are still staging data until the
  owner confirms them — the same warning as above applies, and `ParentCard` / the cat detail page
  hide date and colour rows they have no value for. Never fill those in with guesses.
- Birth dates may be partial (`YYYY` or `YYYY-MM`). Use `formatBirth()` for display; `formatDate()`
  stays strict ISO. `ageFrom()` returns `""` for a year-only birth rather than guessing a month.
- The litters, kittens and reviews in `src/data/` are still staging content. They now point at the
  real cat slugs, but they are demo records and must be replaced before launch.

### Accounts, the desk and media (Phase 5)

- Two gates, both enforced server-side. Adopters need a session (and a confirmed email) before the
  application, contact or review form will submit; staff need a row in `public.staff`. `src/proxy.ts`
  only refreshes the cookie and bounces signed-out `/admin` traffic — the `(protected)` layout and
  every action in `src/app/admin/actions.ts` re-check `staffContext()`.
- Admin writes are zod-validated server actions returning `{ ok, message, errors }`, with
  `revalidatePath` for the admin page *and* every public page the record feeds. Slugs go through
  `uniqueSlug` against the table, never trusted from the form.
- Photos are watermarked in the browser (`src/lib/watermark.ts`) before upload: a diagonal
  `Velvet Pixie Cattery • velvetpixiecattery.com` tile (alpha 0.34, dark outline so it reads on pale
  coats), a solid corner plate, long edge capped at 1600 px, WebP. The mark is meant to be obvious —
  it was raised from an almost invisible alpha 0.1 at the breeder's request. Videos upload untouched.
  Buckets are public-read / staff-write; forms reject stored URLs outside our own buckets
  (`isOwnStorageUrl`).
- The static parent photos in `public/images/cats/` are stamped from the owner's originals by
  `python3 scripts/watermark-photos.py --source <dir>` (Pillow, same layout as the browser mark). It
  overwrites in place, keeps the pixel dimensions, and is the only place the two implementations must
  be kept in step. `--set breeds` does the same for `public/images/breeds/`; `--set all` does both.
- Files travel through `POST /api/admin/media` (multipart: `file`, `bucket`, `path`), never straight
  from the browser to Supabase. The route re-checks `getViewer().isStaff`, allowlists the bucket and
  the path shape, caps images at 12 MB and PDFs/video at 60 MB, and only then writes to storage. This
  keeps the service key on the server and works where the storage host is unreachable from the desk.
- `PhotoUploader` takes several files at once, watermarks them into a preview strip, and only uploads
  when the breeder presses save. The first photo is the lead; each saved photo can be made lead or
  removed. Cats, kittens, litters and reviews all use it; the value is a JSON array of URLs in the
  `photos` field and is re-filtered by `photoRows()` before it reaches the database.
- Every optional date on a public page can be empty — a real litter with no `go_home_from` is normal.

### Gotchas

- `next.config.ts` sets `allowedDevOrigins` for the sandbox preview host. Removing it blocks
  `/_next/*` assets, so client JS never hydrates and `Reveal` content stays invisible.
- `react/no-unescaped-entities` fails the build: use `&apos;` / `&rsquo;` in JSX text.
- The full 7-link nav plus CTA only fits at `xl`; below that the hamburger is the only navigation.
  Keep nav labels `whitespace-nowrap`.
- Never wrap above-the-fold critical copy in `<Reveal>` — it renders at `opacity: 0` until
  hydrated. The hero uses `animate-fade-up` instead.
- `formatDate("")` throws `RangeError: Invalid time value` and takes the whole page down with it. All
  date helpers go through `parseIsoDate()` and return `""`/`—`/`0` for blank or malformed input; render
  a label only when there is a date to put after it.
- Next persists ISR output in `.next/cache` across builds, so a prerendered page can outlive the data
  it was built from. `revalidatePath` after writes keeps it honest; `rm -rf .next/cache` fixes a local
  build that looks haunted.
- `care_guides.published_at` is a full timestamp — slice to `YYYY-MM-DD` before formatting.

### SEO, accessibility and the audits (Phase 6)

- **`createMetadata()` must pass `images`.** Setting `openGraph` in a page's metadata suppresses the
  file-based `src/app/opengraph-image.tsx`, so the card is only referenced because `createMetadata()`
  adds it explicitly. Pass `image` for a per-page social card, `article: { published, updated }` for
  guides.
- Structured data: `Organization` + `WebSite` in the root layout, `LocalBusiness` on `/` only
  (`localBusinessJsonLd()`), `FAQPage` on `/faq`, `Article` on guides, `BreadcrumbList` from
  `<PageIntro path="…">`. Only claim what is true — `publishedValue()` keeps unresolved registration
  numbers out of the schema.
- A new public page needs: `createMetadata()`, an entry in `routes` (`src/lib/site.ts`) for the
  sitemap, an entry in `siteDirectory` for the footer, and a `path` on its `<PageIntro>` for the
  breadcrumb.
- Inline links inside a sentence use `.inline-link` (underline at rest, WCAG 1.4.1). Never rely on
  plum-vs-espresso colour alone.
- Accessible names must contain the visible text: keep a real space between the logo's two spans and
  include the visible "Aa" in the text-size button's label.
- Above-the-fold images are eager, never lazy — a lazy 36 px badge became the LCP element once.
- Bing: `robots.txt` names `bingbot` explicitly (same allow/disallow as `*`), the root layout emits
  `<meta name="msvalidate.01">` only when `BING_SITE_VERIFICATION` is set, and `npm run indexnow`
  submits the live sitemap to IndexNow. The key is the committed `public/<key>.txt`; rotate with
  `INDEXNOW_KEY` plus a matching file. Never hardcode a verification token in the repo.
- The Word documents are generated, not hand-edited: `python3 scripts/make-documents.py [contract|
  breeding|invoice]` reads the drafts in `src/data/` (`contract.ts`, `breeding-contract.ts`,
  `invoice.ts`) and writes the adoption contract, the breeding-rights agreement and the invoice into
  `public/documents/`. Shared layout lives in `scripts/docx_kit.py`; the draft markup it renders is
  `## clause`, `- bullet`, `> callout`, `| table |`. Needs `python-docx` and `Pillow`. Change the text
  first, then regenerate.
- Two audit scripts, both worth running before any push that touches content or layout:
  `npm run audit:site` (needs a running server; checks titles, descriptions, canonicals, `og:image`,
  JSON-LD, alt text, placeholders, inbound internal links) and `npm run audit:lighthouse`
  (floors: perf ≥ 90, a11y/BP/SEO = 100).
- Verification gotcha: `pkill -f "next start"` does not stop the server (the process is
  `next-server`). Use `for pid in $(pgrep -f next-server); do kill -9 $pid; done`, or you will audit
  a stale prerender and conclude your fix did nothing.

### The adoption contract (Phase 8)

- One row in `public.contracts`, slug `adoption-contract`. RLS lets anon read it **only** while
  `status = 'published'`; staff read and write everything.
- `getPublishedContract()` in `src/lib/cms.ts` has no local fallback — it returns `null` unless a
  published row exists. That `null` drives three things at once: `/contract` calls `notFound()`, the
  footer link is not rendered, and the sitemap drops the `/contract` entry (`publishedOnly` on the
  route definition in `src/lib/site.ts`).
- `/contract` is `force-dynamic` on purpose. With ISR, a build taken while the contract was hidden
  cached a 404 that survived publishing until the window expired.
- `/admin/contract` edits the body (`contracts.content_mdx`, the same markdown subset as care
  guides), the version, the standfirst and an optional PDF, and a separate status control publishes
  or hides it. **Saving an edit never changes visibility**, so a half-finished clause cannot go live.
  Publishing with no row yet inserts `src/data/contract.ts` verbatim.
- `src/data/contract.ts` is a template: New Jersey governing law, 72-hour exam, the same 24-month
  breed-relevant guarantee as `/process`, spay/neuter at six months, no declaw, return-to-breeder,
  no cargo. Brackets mark fields filled in at signing. It is not legal advice — the admin page says
  so, and the breeder should have it read before publishing.
- The page reuses `<ArticleBody sections={…} numbered={false} />`; clause numbers live in the
  headings (`## 4. Health guarantee`) so the text can cross-reference them.

### Demo mode (no Supabase project required)

`scripts/demo/` holds a fake Supabase — GoTrue, the PostgREST subset the app sends, and in-memory
storage — so the site can be shown with working accounts before a project exists. Three commands:
`npm run demo:stub`, `npm run demo:build`, `npm run demo:start` (see `scripts/demo/README.md`).

- Seeded from `src/data/*.ts` with deterministic UUIDs, so the preview matches the unconfigured site
  and the admin edit forms validate. Restarting the stub resets everything.
- Accounts: `breeder@velvetpixiecattery.com` (staff, opens `/admin`) and
  `adopter@velvetpixiecattery.com` (forms unlocked), password `VelvetPixie2026`.
- Signup auto-confirms — there is no mailbox — so a new address can sign in straight away.
- Photo uploads do work in demo mode, but not through the stub: with `DEMO_MODE=1` the media route
  writes to `.demo-media/` on disk (gitignored) and `/api/media/<bucket>/<path>` serves it back. The
  rest of the demo has no storage, so nothing is lost by restarting the stub, but the files stay until
  you delete the directory.
- `.next-demo` keeps its ISR cache between `demo:build` runs, so a change to the seed (a guide cover,
  a renamed cat) can stay invisible after a rebuild. `rm -rf .next-demo` before rebuilding when the
  demo is showing old content.
- `demo:build` leaves demo keys inside `.next`. Never deploy that build; `npm run build` (Vercel's
  own) has no Supabase keys and falls back to `src/data`, which is the correct production default.

### Header and the account link

- `AccountLink` (`src/components/layout/account-link.tsx`) sits at the end of the primary nav and in
  the mobile drawer. Its label resolves after hydration from `GET /api/session`: "Sign in" →
  `/account/sign-in?next=<path>`, "Account" → `/account`, "Desk" → `/admin` for staff.
- It is a client fetch on purpose. Reading the viewer in `(site)/layout.tsx` would make every
  marketing page dynamic; the label is the only session-dependent pixel on the site.
- Every state renders the same box (`min-w-[5.2rem]`, same padding), so the button changes colour
  rather than size when it swaps and CLS stays at 0. Guest is champagne-filled; "Account" and "Desk"
  are outlined plum. Keep the box identical if you rename the labels.
- The header is the tightest row in the build. `.shell` caps at 78rem, so from 1280 up the nav has
  1152px minus the scrollbar at *every* width — there is no `2xl` headroom to grow into. Eight links
  plus the CTA only fit at 0.72rem type, 12px gaps and a `px-3.5` CTA. Measure at 1280 before adding
  another link; the logo collides with "Home" the moment it overflows.

### Preview hygiene (learned the hard way)

- The demo build goes to `.next-demo` (`NEXT_DIST_DIR` in `scripts/demo/serve.mjs`, honoured by
  `next.config.ts`). Plain `npm run build` writes `.next`. Keep them apart: rebuilding `.next` while a
  `next start` serves it makes live pages 404 mid-build, which looks exactly like a broken route.
- Serving the preview needs two ports here (12000 and 12001). Check what is listening before blaming
  the app: a leftover `python3 -m http.server` on 12001 once answered `/` with an unrelated page and
  404'd every route under it.
- `.display-2` and `.lead` are real component classes in `globals.css` (section heading, intro
  paragraph). The account pages use them; they were referenced for a while before being defined, so
  those three pages rendered their headings at body size.

### One door: accounts and the desk

- There is a single sign-in page, `/account/sign-in`. `/admin/login` exists only to redirect there,
  and `src/proxy.ts` sends signed-out requests for anything under `/admin` to it with
  `?next=<path>`. Staff who sign in land on `/admin`, adopters on `/account` — `landingFor()` in
  `src/lib/auth/routing.ts` is the one place that decides, and it drops a `next` that a non-staff
  account has no business visiting, so the guard cannot loop.
- Sign-in and registration are **plain form POSTs** to `/api/auth/sign-in` and `/api/auth/register`,
  not Server Actions. A Server Action is addressed by a build-specific id: leave the page open across
  a rebuild, submit, and the new server answers 404. Stable URLs cannot go stale, and the forms work
  without JavaScript. Errors come back as `?error=<code>` and are mapped by `AUTH_ERRORS` in
  `src/lib/auth/forms.ts`; a successful registration returns `?sent=<email>`.
- Redirects from a route handler must use a **relative** `Location` (`seeOther()` in
  `src/lib/auth/redirect.ts`). Behind the sandbox proxy `request.url` is `http://localhost:12000`, so
  `NextResponse.redirect(new URL("/path", request.url))` sends the browser to
  `https://localhost:12000` and dies with ERR_SSL_PROTOCOL_ERROR. `redirect()` from a Server Action
  and `NextResponse.redirect` in middleware are fine — they resolve against forwarded headers.
- `eslint.config.mjs` ignores `.next-demo` as well as `.next`; without that, `npm run lint` lints the
  demo build's generated JS and reports thousands of errors.
- The sign-in and register pages stay open for a signed-in visitor and show a notice with links to
  the desk (staff) or account, plus a sign-out button. They used to redirect, which made `/admin`
  sign-in feel like the only door and hid the pages from the breeder entirely.
- Staff is decided in one place, `checkStaff()` (`src/lib/auth/staff.ts`): the `STAFF_EMAILS`
  allowlist first, then `rpc("is_staff")`, then a select on `public.staff`. The RPC is the important
  one — `is_staff()` is security definer, so it still answers when the staff table's own select
  policy is missing, which is the usual reason a granted breeder still lands on `/account`. The
  sign-in route and `getViewer()` both call it, so the landing page cannot disagree with the guard.
  When it says no, the `/admin` panel prints the signed-in user id and the insert statement that
  fixes it; it never just says "not staff".
- Registration collects full name, city/state, email, password and an explicit acceptance of
  `/privacy` and `/terms`. The route validates all five server-side and stores them as auth user
  metadata (`full_name`, `location`, `terms_version`, `terms_accepted_at`), so no extra table is
  needed and `getViewer()` can show the name. `TERMS_VERSION` lives in `src/lib/auth/forms.ts` —
  bump it when the policies change.
- Nothing sends until the address is confirmed: `requireConfirmedVisitor()` gates applications,
  enquiries and reviews, and registration only reaches the account when Supabase's "Confirm email"
  setting is on. That setting plus `NEXT_PUBLIC_SITE_URL` and the `/auth/confirm` redirect are
  deployment configuration, not code — see `supabase/README.md` § 4.

### The desk shell

- The admin layout is a fixed espresso rail, 16rem from `lg` up: wordmark, `AdminNav`, then the
  signed-in email, "View site" and sign-out pinned to its foot. Below `lg` the rail gives way to a
  disclosure header (`AdminMobileNav`), so the sections never need a horizontal scroller.
- Both branches render the same `AdminNav`; only one is ever displayed, so the `nav` landmark is not
  duplicated for screen readers. The active item is a champagne left rule plus a 7% ivory wash.
  Adding a section is one line in `ITEMS`.
- The panel closes by comparing the route it was opened on with the current one — a `useEffect`
  that calls `setState` trips `react-hooks/set-state-in-effect`, which this repo lints as an error.
