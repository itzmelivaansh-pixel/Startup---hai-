import type { Notification } from "@/types";

const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

/** Activity for the demo account. */
export const demoNotifications: Notification[] = [
  { id: "n1", type: "comment", actorId: "tara", text: "commented on your post about keeping an album log", href: "/post/me1", createdAt: ago(1) },
  { id: "n2", type: "follow", actorId: "ishaan", text: "started following you", href: "/profile/ishaanunplugged", createdAt: ago(4) },
  { id: "n3", type: "like", actorId: "karthik", text: "liked your review of In Rainbows", href: "/post/r29", createdAt: ago(9) },
  { id: "n4", type: "community", text: "Lunch Break or Nayaab? The debate is trending in Indian Hip-Hop", href: "/communities/indian-hip-hop", createdAt: ago(12) },
  { id: "n5", type: "repost", actorId: "zoya", text: "reposted your post about keeping an album log", href: "/post/me1", createdAt: ago(26) },
  { id: "n6", type: "like", actorId: "meher", text: "liked your collection To hear properly this month", href: "/collections/col8", createdAt: ago(40) },
];

/** What a brand-new member sees. */
export const welcomeNotifications: Notification[] = [
  { id: "w1", type: "community", text: "Welcome to SIDE A. Rate an album you know well to get going", href: "/explore", createdAt: ago(0.02) },
  { id: "w2", type: "community", text: "Voting is open for the best albums of 2026", href: "/rankings?list=2026", createdAt: ago(0.1) },
];
