# SIDE A

An India-first social network for people who care about albums. This is an interactive prototype: rate and review albums, join communities, build collections, vote in rankings and follow people with similar taste. It does not stream music.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other commands: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`, `npm test`.

On the first screen, create a profile or choose **Use the demo account** to land in a lived-in one. To start again, use Settings, then Sign out.

## Structure

```
src/
  app/(app)/        Pages that use the main navigation
  app/onboarding/   Landing page and registration flow
  app/privacy/      Privacy and terms
  app/api/artwork/  Looks up official artwork (Deezer, iTunes, then Cover Art Archive)
  components/       layout, feed, music, profile, communities, collections, notifications, settings, onboarding, shared, ui
  data/             Mock catalogue, members, posts, communities, collections, rankings
  lib/store.ts      State, localStorage persistence and every write action
  lib/selectors.ts  Every read: feeds, ratings, rankings, search, taste match
  lib/ui-store.ts   Which dialog is open, and toasts
  types/            Domain types
```

Pages are thin and hand over to a view component. Views read with `selectors` and write with `actions`. Nothing else touches storage.

## Design

Colours, type, spacing and motion are defined once, in `src/app/globals.css`. `npm test` fails if a component steps outside them. The rules are in `CLAUDE.md`.

## Moving to Supabase

1. Create tables from `src/types/index.ts`. Likes, follows, memberships, ratings and votes become join tables keyed by user.
2. Replace the bodies in `actions` (`src/lib/store.ts`) with Supabase calls. Keep the names and arguments.
3. Turn `selectors` into queries. Ratings and rankings should be database views.
4. Replace `readImage` (`src/lib/image.ts`) with uploads to Supabase Storage.
5. Add row-level security before opening it to anyone. Private collections are only hidden in the interface today.

## Artwork

Covers and artist photos are not stored in this repository. The API route finds them by catalogue id and caches results for a week. If nothing matches, a plain labelled tile is shown. Check the Deezer, Apple and Cover Art Archive terms, or arrange a licensed source, before a public launch.

## Content

Artists and albums are real. Members, posts, reviews, ratings, votes and member counts are invented for the prototype. Albums marked "Selected tracks" do not list the full running order.
