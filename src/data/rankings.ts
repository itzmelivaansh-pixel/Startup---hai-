import type { Album } from "@/types";

export interface AlbumRanking {
  id: string;
  title: string;
  description: string;
  match: (a: Album) => boolean;
}

export const albumRankings: AlbumRanking[] = [
  { id: "indian-hip-hop", title: "Top Indian hip-hop albums", description: "Rap from India, in any language.", match: (a) => a.region === "India" && a.genres.some((g) => g.includes("Hip-Hop")) },
  { id: "bollywood", title: "Best Bollywood albums", description: "Hindi film soundtracks, judged as albums.", match: (a) => a.genres.includes("Bollywood") },
  { id: "2026", title: "Best albums of 2026", description: "Everything released this year. Voting closes with the year.", match: (a) => a.year === 2026 },
  { id: "south", title: "Best Tamil and Malayalam albums", description: "Film scores and independents from the south.", match: (a) => ["Tamil", "Malayalam"].includes(a.language) },
  { id: "indie", title: "Best Indian indie", description: "No film attached.", match: (a) => a.region === "India" && a.genres.some((g) => ["Indie", "Experimental", "Metal"].includes(g)) },
  { id: "all", title: "Highest rated albums", description: "Every album in the catalogue.", match: () => true },
];
