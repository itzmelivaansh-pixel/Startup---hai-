# SIDE A

@AGENTS.md

The owner is not a developer and changes this project only by prompting. Make the technical decisions yourself, and ask only about what they want to see or happen.

## Rules

- **Keep the design system.** Use the colours defined in `src/app/globals.css`, the Anek font, and level-meter ratings (`src/components/music/rating.tsx`), never stars or a new palette.
- **Data goes through two files.** Read it through `src/lib/selectors.ts` and save it through `actions` in `src/lib/store.ts`. Components never touch `localStorage` directly.
- **Every button must work.** No placeholders or dead links.
- **Every screen must work on mobile** as well as desktop.
- **After each change:** run `npm run typecheck` and `npm run lint`, check the page in the browser (mobile and desktop widths), then commit.
- **Explain what changed in one or two simple sentences**, without jargon.

## Where things are

- `README.md` has the full folder map.
- Pages in `src/app` are thin and hand over to a view in `src/components/<area>/`.
- Reuse `src/components/ui` and `src/components/shared` before making new components.
- Dialogs are mounted in `src/components/layout/overlays.tsx` and opened with `openOverlay` from `src/lib/ui-store.ts`; use `toast` from the same file for short confirmations.
- Main navigation, desktop and mobile, is in `src/components/layout/app-shell.tsx`.
- Mock content is in `src/data`.

## Running it

Start the preview with the `side-a` entry in `.claude/launch.json` (port 3000). To get past the first screen, choose **Use the demo account**.
