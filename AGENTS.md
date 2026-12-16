# SeeU web app (PWA)

Next.js 15 (App Router) + TypeScript strict + Tailwind 3 version of the SeeU Flutter app, installable on the
home screen. Same Supabase project (PRODUCTION), same accounts, same features as the app wherever a browser allows it.
The Flutter app (branch `flutter`) is the reference for behaviour, texts and database access.

## Rules
- Texts: `t("key", {params})` from `@/lib/i18n`, with the SAME keys as the Flutter `tr.key(...)` (named params: see
  `lib/i18n/keys.ts`, type-checked). Never hardcode a user-facing string. `lib/i18n/messages/` and `keys.ts` are
  generated: never edit or read them whole (grep a key). A string only the web needs goes into the four
  `lib/i18n/web/{fr,en,nl,bg}.json` files, with a `web` prefix (`webInstallTitle`); then `npm run l10n`.
  Never call `t()` at module level (messages aren't loaded yet): call it while rendering or in a function.
- Everything below `I18nProvider` renders in the browser only, so `window`, dates and `t()` are safe in components.
- Data: components never call Supabase directly. They use the `api` object of `lib/data/api.ts` (queries) through the hooks of
  `lib/data/queries.ts` (TanStack Query). Only the anon key exists in this project; never a `service_role` key.
- Errors: api functions throw; the UI shows `errorMessage(e)` from `@/lib/errors` in a toast or an error card.
- Domain objects are camelCase TypeScript types parsed from the snake_case rows in `lib/domain/models.ts`.
- UI: reuse `components/ui` (Button, Card, Sheet, ConfirmSheet, Field, Chip, SegmentedControl, Avatar, Toast…). Mobile
  first (one hand, 360 px wide), max width `max-w-2xl`, light and dark (`dark:` classes), safe areas, icons from
  `lucide-react`, `brand` palette. Buttons with only an icon need `aria-label`. Inputs keep a 16 px font (iOS zoom).
- User content is rendered as text, never as HTML. Links typed by users: only http/https, `rel="noopener noreferrer"`.
- Code and comments in English, comments only where the code isn't obvious. Small components, no file over ~500 lines,
  no duplicated helpers, no `any`, no dead code, no TODO.
- No new npm dependency without being asked.

## Check
`npm run typecheck` · `npm test` · `npm run build`
