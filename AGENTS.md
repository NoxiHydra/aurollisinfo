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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Aurollis info site

- This is the marketing/info site for the Aurollis app, not the app itself: pages are static content plus client-side demos, with no backend. Why: the product lives in a separate project.
- Shared layout (header, footer, aura backdrop, providers) lives in `src/routes/__root.tsx`; page sections and demos live in `src/components/site/`. Why: every route shares one shell.
- Demo logic that mirrors the app's rules lives in `src/lib/pattern-engine.ts` with tests in `src/test/`. Why: the demos must state the app's real thresholds, so changes there need a test.
- The site is dark-only; colours come from tokens in `src/styles.css`, and the aura presets swap `--aura-a/b/c` via `data-aura` on `<html>`. Why: one palette, repainted by the aura switcher.
- Animations use `motion/react`; wrap new entrance effects in `Reveal` and keep `MotionConfig reducedMotion="user"`. Why: consistent motion that respects reduced-motion settings.
- The live app address is `APP_URL` in `src/lib/site-content.ts`. Why: one place to change every "Open Aurollis" link.
