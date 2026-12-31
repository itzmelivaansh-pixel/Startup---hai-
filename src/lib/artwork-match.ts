/** Pure matching helpers, kept separate from the route so they can be tested. */
export interface ArtCandidate { title: string; artist: string; src: string; link: string }
export interface ArtResult { src: string; link: string; source: "Deezer" | "Apple Music" | "Cover Art Archive" }

export const normalise = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "and")
    .replace(/[([].*?[)\]]/g, " ").replace(/\b(ep|single|deluxe|remastered|soundtrack)\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Exact titles win, then titles that begin with the one we want. The artist must agree unless `titleOnly`. */
export function pickMatch(list: ArtCandidate[], title: string, artist: string, titleOnly = false) {
  const t = normalise(title);
  const a = normalise(artist);
  const ok = list.filter((c) => c.src && (titleOnly || normalise(c.artist).includes(a) || (normalise(c.artist) && a.includes(normalise(c.artist)))));
  return ok.find((c) => normalise(c.title) === t) ?? ok.find((c) => normalise(c.title).startsWith(`${t} `));
}

/** The same picture at a sensible size, so a thumbnail never downloads a full cover. */
export const artAt = (src: string, px: 250 | 500 | 1000) =>
  src.includes("coverartarchive.org") ? src.replace(/front-\d+$/, `front-${px === 1000 ? 1200 : px}`) : src.replace(/\/\d+x\d+(?=[-b.])/, `/${px}x${px}`);
