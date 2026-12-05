<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Stack is TanStack Start + Lovable Cloud; the user's brief asked for Next.js/Express/Prisma, which this project cannot host. Why: platform constraint; keep feature parity instead.
- All visible copy lives in `src/lib/i18n/dictionary.ts` (English and Urdu, same shape); product text comes from the bilingual DB columns. Why: every screen must work in both languages.
- Layout uses logical utilities (`ms-`, `pe-`, `start-`, `text-start`, `rtl:`) only, never `left/right`. Why: the site flips to RTL for Urdu.
- Latin text inside Urdu pages (prices, phones, emails, numbers) gets the `keep-latin` class. Why: the RTL rule forces Nastaliq and a 2.2 line-height on everything else.
- Order totals and prices are computed in `src/lib/shop.server.ts` from the database, never taken from the client. Why: public endpoints accept guest orders.
- Pure order rules (phone format, totals, WhatsApp message) live in `src/lib/order.ts` with tests in `src/test/order.test.ts`.
- Public REST endpoints live under `src/routes/api/public/`; the app itself calls the server functions in `src/lib/*.functions.ts`, and both share `*.server.ts` helpers. Why: one implementation, two entry points.
- Admin server functions check `has_role(..., 'admin')` themselves in addition to RLS. Why: the route guard only protects the page.
- Shop contact details and WhatsApp links come from `src/lib/contact.ts` only.
- Brand colours are tokens in `src/styles.css` (`forest`, `cream`, `gold`, `gold-deep`, `charcoal`); use `gold-deep` for gold text on light backgrounds. Why: plain gold fails contrast on cream.
