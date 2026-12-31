import type { Collection } from "@/types";

const d = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const c = (id: string, ownerId: string, title: string, albumIds: string, likes: number, days: number, description: string): Collection =>
  ({ id, ownerId, title, albumIds: albumIds.split(" "), likes, description, visibility: "public", createdAt: d(days) });

export const collections: Collection[] = [
  c("col1", "kabir", "Best Indian hip-hop albums", "nayaab lunch-break bayaan kohinoor moosetape", 318, 4, "Ranked by how often I go back, not by how important they are. Order will change after the next long train ride."),
  c("col2", "zoya", "Favourite albums of 2026", "the-mountain a-little-larger public-fluid aeon", 241, 2, "Still adding. If yours is missing, I probably have not heard it yet."),
  c("col3", "nikhil", "Monsoon, window seat", "96 blonde in-rainbows vinnaithaandi-varuvaayaa folklore cold-mess", 187, 9, "For the Kochi to Kozhikode train, June to September."),
  c("col4", "tara", "Underrated Indian indie", "bismillah dev a-little-larger aalas-ka-pedh public-fluid", 156, 12, "Some of these are loved. None of them are loved enough."),
  c("col5", "meher", "Rahman, front to back", "dil-se vinnaithaandi-varuvaayaa rockstar", 273, 20, "Three soundtracks that work as albums. Play them whole or not at all."),
  c("col6", "rohan", "Albums that changed my life", "ok-computer wish-you-were-here aalas-ka-pedh rakshak am", 98, 26, "In the order they found me."),
  c("col7", "ananya", "After midnight", "random-access-memories aeon after-hours public-fluid the-mountain", 121, 15, "Runs in order from dinner to daylight."),
  c("col8", "me", "To hear properly this month", "bismillah 96 the-mountain", 6, 3, "No phone, no skipping."),
];
