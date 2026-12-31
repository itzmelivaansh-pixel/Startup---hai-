import type { User } from "@/types";

const s = (x: string) => x.split(" ");
type Rest = Pick<User, "bio" | "location" | "genres" | "followerCount"> & { artists: string; top: string; more?: string; follows: string };
const u = (id: string, username: string, name: string, r: Rest): User => ({
  id, username, name, bio: r.bio, location: r.location, genres: r.genres, followerCount: r.followerCount,
  artistIds: s(r.artists), topIds: s(r.top), favouriteIds: [...s(r.top), ...(r.more ? s(r.more) : [])], followingIds: s(r.follows),
});

export const users: User[] = [
  u("kabir", "kabirwrites", "Kabir Anand", { location: "New Delhi", followerCount: 4820, genres: ["Indian Hip-Hop", "Hip-Hop", "R&B"],
    bio: "I transcribe Hindi rap for fun and argue about it for free. Working on a zine about Delhi producers.",
    artists: "seedhe-maut kendrick-lamar divine frank-ocean", top: "nayaab to-pimp-a-butterfly lunch-break blonde bayaan", more: "damn kohinoor moosetape", follows: "zoya rohan gurleen ishaan" }),
  u("meher", "meherplayback", "Meher Qureshi", { location: "Mumbai", followerCount: 6130, genres: ["Bollywood", "Indie", "Soundtrack"],
    bio: "Reads liner notes. Will tell you who wrote the lyrics whether you asked or not.",
    artists: "ar-rahman arijit-singh prateek-kuhad", top: "rockstar dil-se aashiqui-2 cold-mess folklore", more: "ae-dil-hai-mushkil vinnaithaandi-varuvaayaa", follows: "karthik ishaan zoya" }),
  u("karthik", "karthiksgramophone", "Karthik Subramanian", { location: "Chennai", followerCount: 3910, genres: ["Tamil", "Soundtrack", "Rock"],
    bio: "Sound engineer. Three speakers, one of them works. Rahman background scores deserve their own releases.",
    artists: "ar-rahman govind-vasantha pink-floyd radiohead", top: "vinnaithaandi-varuvaayaa 96 the-dark-side-of-the-moon rockstar in-rainbows", more: "dil-se ok-computer", follows: "nikhil meher rohan" }),
  u("ananya", "ananyaafterdark", "Ananya Bose", { location: "Kolkata", followerCount: 2740, genres: ["Electronic", "Experimental", "Indie"],
    bio: "DJ on weekends, archivist on weekdays. Looking for tapes of nineties Kolkata radio.",
    artists: "khokkosh ox7gen daft-punk radiohead", top: "random-access-memories public-fluid in-rainbows aeon bismillah", more: "dev the-mountain", follows: "rohan nikhil zoya" }),
  u("gurleen", "gurleenxbass", "Gurleen Sandhu", { location: "Chandigarh", followerCount: 5290, genres: ["Punjabi", "Hip-Hop", "Pop"],
    bio: "Punjabi music past, present and very loud. Car speakers are the only honest speakers.",
    artists: "sidhu-moose-wala divine the-weeknd", top: "moosetape after-hours lunch-break damn my-beautiful-dark-twisted-fantasy", follows: "kabir zoya" }),
  u("rohan", "rohanfeedback", "Rohan Lyngdoh", { location: "Shillong", followerCount: 1980, genres: ["Rock", "Metal", "Indie"],
    bio: "Plays bass badly in a good band. Keeps every ticket stub.",
    artists: "radiohead pink-floyd bloodywood the-local-train", top: "ok-computer wish-you-were-here rakshak aalas-ka-pedh am", more: "a-little-larger in-rainbows", follows: "karthik ananya ishaan" }),
  u("zoya", "zoyaonrepeat", "Zoya Fernandes", { location: "Bengaluru", followerCount: 7450, genres: ["Pop", "R&B", "Indian Hip-Hop"],
    bio: "Album cycles are my sport. One long review every Sunday, shorter opinions daily.",
    artists: "frank-ocean taylor-swift billie-eilish seedhe-maut", top: "blonde folklore when-we-all-fall-asleep nayaab channel-orange", more: "after-hours the-mountain", follows: "kabir meher ananya" }),
  u("ishaan", "ishaanunplugged", "Ishaan Rathore", { location: "Jaipur", followerCount: 1560, genres: ["Indie", "Folk", "Rock"],
    bio: "Open-mic regular. Knows four chords and all of The Local Train.",
    artists: "prateek-kuhad anuv-jain the-local-train", top: "aalas-ka-pedh cold-mess husn folklore bismillah", more: "am rockstar", follows: "meher rohan" }),
  u("nikhil", "nikhilmenonmix", "Nikhil Menon", { location: "Kochi", followerCount: 2210, genres: ["Malayalam", "Electronic", "Soundtrack"],
    bio: "Film scores and long drives. I make a playlist for every monsoon.",
    artists: "sushin-shyam ar-rahman govind-vasantha daft-punk", top: "aavesham 96 random-access-memories vinnaithaandi-varuvaayaa blonde", follows: "karthik ananya" }),
  u("tara", "taradoeslistening", "Tara Deshpande", { location: "Pune", followerCount: 890, genres: ["Indie", "Electronic", "Pop"],
    bio: "One album a day since January 2025. Current streak unbroken, sanity less so.",
    artists: "ritviz peter-cat-recording-co arctic-monkeys gorillaz", top: "bismillah dev am the-mountain in-rainbows", more: "blonde when-we-all-fall-asleep", follows: "ananya ishaan zoya" }),
];

/** Signed-in account used by the "Use the demo account" option. */
export const demoUser: User = {
  id: "me", username: "demo", name: "Neel Kapadia", location: "Mumbai", followerCount: 142,
  bio: "Collecting albums the way other people collect trains. Mostly hip-hop, some Radiohead, too much Rahman.",
  genres: ["Indian Hip-Hop", "Rock", "R&B", "Bollywood"],
  artistIds: s("seedhe-maut frank-ocean radiohead ar-rahman"),
  topIds: s("blonde nayaab ok-computer rockstar to-pimp-a-butterfly"),
  favouriteIds: s("blonde nayaab ok-computer rockstar to-pimp-a-butterfly lunch-break bismillah in-rainbows 96"),
  followingIds: s("kabir zoya karthik"),
};

/** Members without a photo are shown by a favourite cover. Each one here is different, so people stay easy to tell apart. */
export const avatarAlbums: Record<string, string> = {
  demo: "ok-computer", kabirwrites: "nayaab", meherplayback: "rockstar", karthiksgramophone: "vinnaithaandi-varuvaayaa",
  ananyaafterdark: "random-access-memories", gurleenxbass: "moosetape", rohanfeedback: "wish-you-were-here", zoyaonrepeat: "blonde",
  ishaanunplugged: "aalas-ka-pedh", nikhilmenonmix: "aavesham", taradoeslistening: "bismillah",
};
