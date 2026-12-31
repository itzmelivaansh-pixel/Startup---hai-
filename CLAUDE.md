# SIDE A

@AGENTS.md

The owner is not a developer and changes this project only by prompting. Make the technical decisions yourself, and ask only about what they want to see or happen.

## Rules

- **Keep the design system** (below). Use the colours defined in `src/app/globals.css`, the Commit Mono font (Anek only for Indian scripts, which Commit Mono does not have), and level-meter ratings (`src/components/music/rating.tsx`), never stars or a new palette.
- **Data goes through two files.** Read it through `src/lib/selectors.ts` and save it through `actions` in `src/lib/store.ts`. Components never touch `localStorage` directly.
- **Every button must work.** No placeholders or dead links.
- **Every screen must work on mobile** as well as desktop.
- **After each change:** run `npm run typecheck`, `npm run lint` and `npm test`, check the page in the browser (mobile and desktop widths), then commit.
- **Explain what changed in one or two simple sentences**, without jargon.

## Design system

Every value lives in `src/app/globals.css`. Tailwind's own scales are switched off, so an off-system class does nothing and `npm test` reports it. Fix the class; do not add a token unless the owner asks for something the system cannot do.

- **Feel:** a music publication with a social network inside it. Large type, real artwork, plenty of space. Not a dashboard: avoid boxes inside boxes, extra borders and shadows.
- **Colour:** black page, two greys for surfaces and lines, two text shades, one pink. Pink means "you can act on this", "this is selected" or "you rated this". No gradients, except on the landing headline (`text-hero`).
- **Type:** Commit Mono everywhere. Its letters are wide, so check long names on phones and let them wrap to two lines instead of cutting them off. Headings use `heading-1` to `heading-5`, never loose sizes. No italics. No small label above a headline.
- **Spacing:** 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128. Use `stack` between page sections and `with-rail` for a side column.
- **Controls:** buttons and tap areas at least 44px (`tap` for short text links), one 4px corner radius, one motion curve.
- **Icons:** import from `src/components/ui/icons.ts` (Phosphor). `weight="fill"` means switched on.
- **Copy:** sentence case, plain and specific, no hype words, no invented statistics.

## Where things are

- `README.md` has the full folder map.
- Pages in `src/app` are thin and hand over to a view in `src/components/<area>/`.
- Reuse `src/components/ui` and `src/components/shared` before making new components.
- Dialogs are mounted in `src/components/layout/overlays.tsx` and opened with `openOverlay` from `src/lib/ui-store.ts`; use `toast` from the same file for short confirmations.
- Main navigation, desktop and mobile, is in `src/components/layout/app-shell.tsx`.
- Mock content is in `src/data`.

## Running it

Start the preview with the `side-a` entry in `.claude/launch.json` (port 3000). To get past the first screen, choose **Use the demo account**.
