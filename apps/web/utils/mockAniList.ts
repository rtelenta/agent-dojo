import { sleep } from "./sleep";

export type MockMedia = {
  id: string;
  title: string;
  genres: string[];
  averageScore: number;
  popularity: number;
  description: string;
};

/**
 * Stand-in for AniList's public GraphQL API (see design/README.md's
 * "Data Integration Notes"). Shaped like a real AniList media record so a
 * real fetch could later replace these functions without touching call
 * sites — but every field here is hand-authored sample data, not fetched.
 */
const CATALOG: MockMedia[] = [
  {
    id: "aot",
    title: "Attack on Titan",
    genres: ["Action", "Drama"],
    averageScore: 90,
    popularity: 98,
    description:
      "Humanity lives caged behind massive walls after being nearly wiped out by giant, mindless Titans.",
  },
  {
    id: "yourname",
    title: "Your Name.",
    genres: ["Romance", "Drama", "Fantasy"],
    averageScore: 85,
    popularity: 90,
    description:
      "Two strangers find themselves swapping bodies and, eventually, chasing a connection across time.",
  },
  {
    id: "onepiece",
    title: "One Piece",
    genres: ["Adventure", "Comedy", "Fantasy"],
    averageScore: 88,
    popularity: 99,
    description:
      "A rubber-bodied pirate sails the Grand Line with his crew in search of the legendary treasure One Piece.",
  },
  {
    id: "deathnote",
    title: "Death Note",
    genres: ["Mystery", "Psychological", "Thriller", "Supernatural"],
    averageScore: 84,
    popularity: 97,
    description:
      "A high schooler who finds a supernatural notebook that kills anyone whose name is written in it wages a war against a genius detective.",
  },
  {
    id: "frieren",
    title: "Frieren: Beyond Journey's End",
    genres: ["Adventure", "Fantasy", "Drama"],
    averageScore: 93,
    popularity: 89,
    description:
      "An elf mage who outlives her old adventuring party sets out to understand humanity, one slow century at a time.",
  },
  {
    id: "csm",
    title: "Chainsaw Man",
    genres: ["Action", "Horror", "Supernatural"],
    averageScore: 86,
    popularity: 92,
    description:
      "A devil hunter who fuses with his chainsaw devil dog claws his way out of poverty and into a violent new life.",
  },
  {
    id: "vinland",
    title: "Vinland Saga",
    genres: ["Action", "Adventure", "Drama"],
    averageScore: 89,
    popularity: 80,
    description:
      "A young Viking driven by revenge slowly finds a different reason to live amid endless war.",
  },
  {
    id: "mobpsycho",
    title: "Mob Psycho 100",
    genres: ["Action", "Comedy", "Supernatural"],
    averageScore: 87,
    popularity: 78,
    description:
      "A psychic middle schooler tries to live an ordinary life while his powers keep dragging him into extraordinary trouble.",
  },
  {
    id: "jjk",
    title: "Jujutsu Kaisen",
    genres: ["Action", "Supernatural", "Horror"],
    averageScore: 85,
    popularity: 96,
    description:
      "A student swallows a cursed talisman to save his friends and is drawn into a hidden war against curses.",
  },
  {
    id: "weathering",
    title: "Weathering With You",
    genres: ["Romance", "Drama", "Fantasy"],
    averageScore: 82,
    popularity: 75,
    description:
      "A runaway teen befriends a girl who can control the weather, and has to decide what he's willing to trade for it.",
  },
  {
    id: "silentvoice",
    title: "A Silent Voice",
    genres: ["Romance", "Drama"],
    averageScore: 89,
    popularity: 74,
    description:
      "A former bully seeks redemption with the deaf classmate he once tormented.",
  },
  {
    id: "toradora",
    title: "Toradora!",
    genres: ["Romance", "Comedy", "Slice of Life"],
    averageScore: 65,
    popularity: 70,
    description:
      "Two mismatched classmates team up to help each other win over their respective crushes.",
  },
  {
    id: "hunterxhunter",
    title: "Hunter x Hunter",
    genres: ["Adventure", "Action", "Fantasy"],
    averageScore: 90,
    popularity: 88,
    description:
      "A boy sets out to become a licensed Hunter and find the father who abandoned him.",
  },
  {
    id: "madeinabyss",
    title: "Made in Abyss",
    genres: ["Adventure", "Drama", "Mystery", "Sci-Fi"],
    averageScore: 87,
    popularity: 68,
    description:
      "An orphan and the robot boy she rescues descend into a bottomless, monster-filled chasm to find her mother.",
  },
  {
    id: "fmab",
    title: "Fullmetal Alchemist: Brotherhood",
    genres: ["Adventure", "Action", "Fantasy", "Drama"],
    averageScore: 94,
    popularity: 95,
    description:
      "Two brothers use alchemy in a doomed attempt to bring their mother back, and pay a heavy price for it.",
  },
  {
    id: "monster",
    title: "Monster",
    genres: ["Mystery", "Psychological", "Thriller", "Drama"],
    averageScore: 90,
    popularity: 62,
    description:
      "A surgeon who once saved a child's life spends years hunting the killer that child became.",
  },
  {
    id: "erased",
    title: "Erased",
    genres: ["Mystery", "Psychological", "Thriller", "Supernatural"],
    averageScore: 62,
    popularity: 71,
    description:
      "A man who involuntarily travels back in time tries to prevent a childhood tragedy before it happens again.",
  },
  {
    id: "promisedneverland",
    title: "The Promised Neverland",
    genres: ["Mystery", "Thriller", "Horror"],
    averageScore: 58,
    popularity: 76,
    description:
      "Three gifted orphans discover the horrifying truth behind the idyllic house that raised them.",
  },
  {
    id: "spyfamily",
    title: "Spy x Family",
    genres: ["Action", "Comedy", "Slice of Life"],
    averageScore: 82,
    popularity: 94,
    description:
      "A spy, an assassin, and a telepath form a fake family, each hiding their true identity from the others.",
  },
  {
    id: "demonslayer",
    title: "Demon Slayer",
    genres: ["Action", "Fantasy", "Supernatural"],
    averageScore: 83,
    popularity: 97,
    description:
      "A boy whose family was slaughtered by a demon trains to become a demon slayer and cure his sister.",
  },
  {
    id: "haikyuu",
    title: "Haikyuu!!",
    genres: ["Sports", "Comedy", "Drama"],
    averageScore: 85,
    popularity: 82,
    description:
      "A short but relentless high schooler chases his dream of playing top-level volleyball.",
  },
];

function delay(): Promise<void> {
  return sleep(400 + Math.random() * 300);
}

/** Mirrors AniList's `Page(perPage:15){ media(genre, sort:POPULARITY_DESC) }`. */
export async function mockFetchByGenre(genre: string): Promise<MockMedia[]> {
  await delay();
  return CATALOG.filter((media) => media.genres.includes(genre))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 15);
}

/** Mirrors AniList's `Media(search: $s)` — first case-insensitive title match. */
export async function mockSearchMedia(query: string): Promise<MockMedia> {
  await delay();
  const needle = query.trim().toLowerCase();
  const match = CATALOG.find((media) =>
    media.title.toLowerCase().includes(needle),
  );
  if (!match) {
    throw new Error(`no match found for "${query}"`);
  }
  return match;
}
