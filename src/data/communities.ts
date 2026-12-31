import type { Community } from "@/types";

const rules = [
  "Argue about the music, not the person.",
  "Mark leaks and spoilers, and do not link to them.",
  "Self-promotion goes in the weekly thread.",
];

const c = (
  id: string, name: string, script: string, tone: string, memberCount: number,
  genres: string[], moderatorIds: string[], description: string,
): Community => ({ id, name, script, tone, memberCount, genres, moderatorIds, description, rules });

export const communities: Community[] = [
  c("indian-hip-hop", "Indian Hip-Hop", "हिप हॉप", "#7a2338", 48200, ["Indian Hip-Hop", "Hip-Hop"], ["kabir", "zoya"], "Delhi, Mumbai, Bengaluru, Srinagar and everywhere else someone is writing bars. Albums, battles, beats and beef, within reason."),
  c("bollywood-music", "Bollywood Music", "फ़िल्मी", "#8a4b12", 61400, ["Bollywood", "Playback"], ["meher"], "Film music from the black-and-white years to last Friday. Composers and lyricists get credit here, not only singers."),
  c("hindi-indie", "Hindi Indie", "अपना इंडी", "#1f5c55", 27900, ["Indie", "Folk"], ["ishaan", "meher"], "Songs without a film attached. Bedroom recordings, club gigs and the bands we keep hoping will reunite."),
  c("punjabi-music", "Punjabi Music", "ਪੰਜਾਬੀ", "#9a6a0a", 53600, ["Punjabi"], ["gurleen"], "Folk, bhangra, rap and the diaspora sound. From Surjit Bindrakhia to this week's drop."),
  c("tamil-music", "Tamil Music", "தமிழ்", "#234a86", 39100, ["Tamil", "Soundtrack"], ["karthik"], "Ilaiyaraaja, Rahman, Anirudh, Santhosh Narayanan, and the independents. The composer debate never closes."),
  c("malayalam-music", "Malayalam Music", "മലയാളം", "#2c5a2a", 18300, ["Malayalam", "Soundtrack"], ["nikhil"], "Film scores, bands and the new Kerala independent wave. Translations welcome, always."),
  c("rock-and-metal", "Rock and Metal", "Rock/Metal", "#4a4a52", 22400, ["Rock", "Metal"], ["rohan"], "Riffs from Shillong to Sheffield. Gig reports, gear talk and long arguments about drum sound."),
  c("electronic-music", "Electronic Music", "Electronic", "#4c2f80", 16700, ["Electronic"], ["ananya"], "Producers, selectors and people who stay till the lights come on. Techno, bass, house and everything beside it."),
  c("international-pop", "International Pop", "Pop", "#8c2f6b", 34800, ["Pop", "R&B"], ["zoya"], "Big choruses, careful listening. Album cycles, deep cuts and rankings nobody will agree on."),
  c("underground-music-india", "Underground Music India", "अंडरग्राउंड", "#5b3620", 9400, ["Experimental", "Indie", "Electronic"], ["ananya", "rohan"], "Under ten thousand monthly listeners, or it feels that way. Post the thing nobody else is posting."),
];
