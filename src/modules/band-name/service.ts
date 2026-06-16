import type {
  BandNameAvailabilityResponse,
  BandNameGenerateRequest,
  BandNameGenerateResponse,
  BandNameIdea,
  BandNameRemixRequest,
  BandNameScores,
  BandNameStyle,
  BandNameVibe,
} from "@/lib/band-name-types";

type WordPools = {
  adjectives: string[];
  nouns: string[];
  places: string[];
  symbols: string[];
  motions: string[];
  textures: string[];
  taglines: string[];
};

const PROFANITY = new Set([
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "cunt",
  "bastard",
  "slut",
  "whore",
]);

const GENERIC_NAMES = new Set([
  "electric dreams",
  "neon nights",
  "dark soul",
  "midnight riders",
  "black hearts",
  "wild fire",
  "the rebels",
  "broken dreams",
  "silent echoes",
]);

const RESERVED_REFERENCE_WORDS = new Set([
  "beatles",
  "radiohead",
  "nirvana",
  "metallica",
  "coldplay",
  "slowdive",
  "cure",
  "smiths",
  "oasis",
  "blur",
  "m83",
]);

const LOW_IMAGE_SEED_WORDS = new Set([
  "late",
  "drive",
  "drives",
  "driving",
  "sound",
  "sounds",
  "band",
  "music",
  "song",
  "songs",
  "the",
  "and",
  "for",
  "with",
  "from",
  "into",
  "onto",
  "your",
  "our",
]);

const VIBE_BANK: Record<BandNameVibe, WordPools> = {
  "indie-dreamy": {
    adjectives: ["Velvet", "Silver", "Soft", "Lunar", "Paper", "Faded", "Coastal", "Blue", "Quiet", "Honey", "Lonely", "Echoing", "Porcelain", "Blush", "Modern", "Afterhour", "Night"],
    nouns: ["Harbor", "Bloom", "Signal", "Cinema", "Youth", "Shiver", "Orchid", "Weather", "Lantern", "Afterglow", "Garden", "Fiction", "Shadows", "Wires", "Dreamlines", "Frequency", "Lights", "Crowd", "Machine", "Barroom"],
    places: ["Motel", "Coast", "Avenue", "Valley", "Arcade", "Pier", "Bedroom", "Station"],
    symbols: ["Comet", "Postcard", "Halo", "Window", "Polaroid", "Satellite", "Ribbon", "Mirror", "Cipher", "Storm"],
    motions: ["Drift", "Sway", "Glow", "Bloom", "Evolve", "Charge"],
    textures: ["hazy", "soft-focus", "reverb-heavy", "washed-out", "luminous"],
    taglines: ["dream pop shimmer with a pulse", "soft-focus guitars and coastal static", "midnight melodies with a warm afterglow"],
  },
  "dark-cinematic": {
    adjectives: ["Crimson", "Hollow", "Noir", "Iron", "Last", "Cold", "Silent", "Buried", "Cathedral", "Violet"],
    nouns: ["Ritual", "Empire", "Static", "Machine", "Funeral", "Shade", "Smoke", "Omen", "Choir", "Voltage"],
    places: ["District", "Boulevard", "Chapel", "Tunnel", "Station", "Theater", "Basement", "Overpass"],
    symbols: ["Crown", "Dagger", "Signal", "Lantern", "Monument", "Veil", "Relic", "Archive"],
    motions: ["Burn", "Fade", "Collapse", "Haunt", "Pulse", "Charge"],
    textures: ["nocturnal", "cinematic", "ritualistic", "smoke-filled", "tense"],
    taglines: ["nocturnal rock built for the end credits", "cathedral-sized tension and low-lit hooks", "rituals, static, and city shadows"],
  },
  "bright-punchy": {
    adjectives: ["Lucky", "Wild", "Turbo", "Young", "Royal", "Stereo", "Bright", "Candy", "Golden", "Flash"],
    nouns: ["Weekend", "Riot", "Comet", "Parade", "Rocket", "Club", "Crash", "Disco", "Avenue", "Spark"],
    places: ["City", "Drive", "Arcade", "Beach", "Street", "Rooftop", "Boardwalk", "Skatepark"],
    symbols: ["Firework", "Sticker", "Megaphone", "Lightning", "Banner", "Sneaker", "Radio", "Crown"],
    motions: ["Jump", "Rush", "Spin", "Blast", "Flash", "Charge"],
    textures: ["punchy", "festival-ready", "glossy", "high-voltage", "hooky"],
    taglines: ["hooks, sweat, and confetti", "festival-ready choruses with bright edges", "sugar-rush indie rock for loud rooms"],
  },
  "retro-neon": {
    adjectives: ["Chrome", "Midnight", "Laser", "Violet", "Radio", "Silver", "Ultraviolet", "Mirage", "Analog", "Afterdark"],
    nouns: ["Driver", "Signal", "Static", "Dream", "Cassette", "Phantom", "Circuit", "Frequency", "Horizon", "Reactor"],
    places: ["Freeway", "Arcade", "Boulevard", "Sunset", "Harbor", "Mall", "Terminal", "Motel"],
    symbols: ["VHS", "Satellite", "Console", "Mirage", "Headlight", "Billboard", "Prism", "Keytar"],
    motions: ["Glow", "Pulse", "Run", "Fade", "Shine", "Charge"],
    textures: ["synth-lit", "chrome-plated", "cassette-warm", "late-night", "retro-future"],
    taglines: ["synth haze after midnight", "retro future romance with chrome edges", "cassette-era heat and neon longing"],
  },
  "heavy-raw": {
    adjectives: ["Rust", "Ash", "Savage", "Black", "Bitter", "Grave", "Feral", "Iron", "Broken", "Wired"],
    nouns: ["Ruin", "Riot", "Vessel", "Circuit", "Wound", "Engine", "Furnace", "Thorn", "Anvil", "Static"],
    places: ["Quarry", "Warehouse", "Foundry", "Underpass", "Pit", "Mill", "Barricade", "Rail"],
    symbols: ["Hammer", "Cinder", "Chain", "Crown", "Razor", "Signal", "Totem", "Sirens"],
    motions: ["Crush", "Burn", "Break", "Roar", "Grind", "Charge"],
    textures: ["raw", "distorted", "metallic", "abrasive", "high-impact"],
    taglines: ["distorted pressure with a hard edge", "basement-volume riffs and steel nerves", "raw hooks built for damaged amplifiers"],
  },
  "folk-earthy": {
    adjectives: ["Amber", "Wilder", "North", "River", "Hearth", "Oak", "Dusty", "Golden", "Lowland", "Juniper"],
    nouns: ["Hollow", "Meadow", "Lantern", "Kin", "Valley", "Weather", "Pilgrim", "Sparrow", "Orchard", "Cairn"],
    places: ["Creek", "Ridge", "Cabin", "Field", "Hill", "Crossing", "Road", "Porch"],
    symbols: ["Compass", "Candle", "Flint", "Branch", "Bell", "Map", "Moon", "Needle"],
    motions: ["Wander", "Gather", "Rise", "Bloom", "Carry", "Evolve"],
    textures: ["warm", "handmade", "earth-toned", "intimate", "weathered"],
    taglines: ["warm harmonies and weathered stories", "handmade songs with road dust on them", "earthy melodies for late porch lights"],
  },
  "electronic-futuristic": {
    adjectives: ["Quantum", "Synthetic", "Glass", "Vector", "Neural", "Digital", "Prism", "Solar", "Binary", "Lucid"],
    nouns: ["Protocol", "Array", "Pulse", "Grid", "Mirage", "Engine", "Bloom", "Signal", "Interface", "Orbit"],
    places: ["Terminal", "Lab", "Skyline", "Server", "Platform", "Metro", "Habitat", "Tower"],
    symbols: ["Cipher", "Beacon", "Prism", "Drone", "Index", "Module", "Helix", "Codec"],
    motions: ["Render", "Sync", "Glide", "Loop", "Transmit", "Charge"],
    textures: ["futuristic", "precise", "glitch-lit", "sleek", "machine-bright"],
    taglines: ["sleek synth pressure with human edges", "future club energy with cinematic detail", "glitch-lit hooks and clean voltage"],
  },
  "experimental-weird": {
    adjectives: ["Odd", "Soft", "Glass", "Leftfield", "Broken", "Orange", "Tiny", "Magnetic", "Upside", "Lucid"],
    nouns: ["Weather", "Museum", "Choir", "Algorithm", "Garden", "Mouth", "Paradox", "Furniture", "Planet", "Animal"],
    places: ["Kitchen", "Attic", "Planetarium", "Museum", "Elevator", "Clinic", "Island", "Canal"],
    symbols: ["Fork", "Mask", "Compass", "Rabbit", "Bell", "Tape", "Diagram", "Marble"],
    motions: ["Wobble", "Fold", "Blink", "Melt", "Shuffle", "Evolve"],
    textures: ["leftfield", "art-damaged", "strange", "playfully jagged", "unpredictable"],
    taglines: ["art-pop angles with strange little hooks", "leftfield texture for listeners who like surprises", "playful chaos with a memorable center"],
  },
};

const GENRE_BANKS = [
  {
    match: /(indie|dream|shoegaze|alt|alternative|post[- ]punk|bedroom)/i,
    adjectives: ["Pale", "Hazy", "Slow", "North", "Blue", "Wistful"],
    nouns: ["Youth", "Static", "Harbor", "Bloom", "Gloom", "Reverb"],
  },
  {
    match: /(metal|hardcore|punk|grunge|noise|doom|industrial)/i,
    adjectives: ["Rust", "Ash", "Dead", "Savage", "Black", "Feral"],
    nouns: ["Ruin", "Riot", "Grave", "Vessel", "Thorn", "Furnace"],
  },
  {
    match: /(pop|dance|disco|electro|synth|house|club)/i,
    adjectives: ["Ultra", "Golden", "Electric", "Candy", "Star", "Gloss"],
    nouns: ["Disco", "Hearts", "Weekend", "Signal", "Satellite", "Pulse"],
  },
  {
    match: /(hip hop|rap|trap|drill|r&b|soul)/i,
    adjectives: ["Heavy", "Young", "Royal", "Cold", "Velvet", "Late"],
    nouns: ["League", "Ghost", "Code", "District", "Wave", "Crown"],
  },
  {
    match: /(folk|country|americana|bluegrass|roots|acoustic)/i,
    adjectives: ["Amber", "Dusty", "River", "Wilder", "Oak", "Hearth"],
    nouns: ["Creek", "Hollow", "Lantern", "Valley", "Road", "Porch"],
  },
];

const LATINISH_SUFFIXES = ["a", "um", "is", "ora", "ium", "ella", "aris"];
const INVENTED_SUFFIXES = ["Wave", "Veil", "Club", "Scene", "Works", "Sound", "Tape", "Core", "Noise", "Riot", "Nova", "Mode", "Echo", "Signal", "Theory", "Audio", "Verse", "City", "Lab", "Room", "Drive", "Chapel", "Garden", "Line", "Glow", "Bloom", "Storm", "Static", "Orbit", "Circuit", "Union", "Hearts"];
const BAND_TAILS = ["Club", "Society", "Collective", "Parade", "Crew", "Department", "Assembly", "Union", "House", "Circle", "Council", "Company", "Choir", "Office", "Station", "Room", "Arcade"];
const CONNECTOR_WORDS = ["Of", "And", "In", "From", "Under", "Over", "Beyond", "Without", "Within", "After", "Before", "Between", "Across"];
const RELATION_WORDS = ["Within", "Without", "Across", "Between", "Over"];
const INVENTED_SYLLABLES = ["na", "ne", "ni", "no", "la", "lo", "ra", "ri", "ro", "ta", "to", "sa", "so", "va", "ve", "ka", "ko", "mi", "mo", "xo", "luna", "mira", "haze", "veil", "bloom", "glow", "sway", "dusk", "opal", "volt", "riot", "storm", "amp", "glitch", "static", "wire", "neon", "orbit", "nova", "flux"];
const CINEMATIC_TAILS = ["After Hours", "In The Dark", "At Sundown", "At Dawn", "On Fire", "In Silence", "Under Moonlight", "Beyond The City", "Under Neon"];

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function titleCase(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word))
    .join(" ");
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function squash(value: string) {
  return value.replace(/\s+/g, "").replace(/[^a-z0-9]/gi, "").trim();
}

function dedupeDouble(value: string) {
  return value.replace(/([a-z])\1\1+/gi, "$1$1").replace(/(\d)\1\1+/g, "$1$1");
}

function phraseKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function uniq(words: string[]) {
  const map = new Map<string, string>();
  for (const word of words) {
    const clean = titleCase(word.replace(/[_-]+/g, " "));
    if (!clean || clean.length < 2) continue;
    map.set(normalize(clean), clean);
  }
  return [...map.values()];
}

function toList(value?: string[] | string) {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(",") : value;
  return uniq(raw.split(/[,;\n]+/).flatMap((part) => part.split(/\s+and\s+/i)));
}

function tokenize(value = "") {
  return uniq(value.split(/[^a-zA-Z0-9'-]+/).filter((word) => word.length >= 3));
}

function imageTokens(value = "") {
  return tokenize(value).filter((word) => !LOW_IMAGE_SEED_WORDS.has(word.toLowerCase()));
}

function seedWords(value = "") {
  return imageTokens(value).slice(0, 7);
}

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function pickFromSeed(seed: string[], fallback: string[]) {
  if (seed.length && Math.random() < 0.55) return titleCase(pick(seed));
  return pick(fallback);
}

function pickDistinct(items: string[]) {
  const first = pick(items);
  let second = pick(items);
  for (let index = 0; normalize(first) === normalize(second) && index < 12; index++) {
    second = pick(items);
  }
  return [first, second] as const;
}

function pickDifferent(items: string[], value: string) {
  let selected = pick(items);
  for (let index = 0; normalize(selected) === normalize(value) && index < 12; index++) {
    selected = pick(items);
  }
  return selected;
}

function resolveGenrePack(genre = "", subgenre = "") {
  const text = `${genre} ${subgenre}`;
  return GENRE_BANKS.find((pack) => pack.match.test(text)) ?? { adjectives: [], nouns: [] };
}

function buildPools(options: BandNameGenerateRequest): WordPools {
  const vibe = VIBE_BANK[options.vibe ?? "indie-dreamy"];
  const genrePack = resolveGenrePack(options.genre, options.subgenre);
  const seed = seedWords(options.seedPhrase);
  const themeWords = toList(options.themes).flatMap(tokenize);
  const inspirationWords = toList(options.inspirations)
    .flatMap(tokenize)
    .filter((word) => !RESERVED_REFERENCE_WORDS.has(word.toLowerCase()));
  const geoWords = tokenize(options.geoFlavor);
  const extra = uniq([...themeWords, ...inspirationWords, ...seed]);

  return {
    adjectives: uniq([...vibe.adjectives, ...genrePack.adjectives]),
    nouns: uniq([...vibe.nouns, ...genrePack.nouns, ...themeWords, ...inspirationWords, ...seed]),
    places: uniq([...vibe.places, ...themeWords, ...seed, ...geoWords]),
    symbols: uniq([...vibe.symbols, ...extra]),
    motions: uniq(vibe.motions),
    textures: uniq(vibe.textures),
    taglines: vibe.taglines,
  };
}

function containsBlockedWord(name: string, blocked: string[]) {
  const key = phraseKey(name);
  return blocked.some((word) => key.split(/\s+/).includes(word.toLowerCase()));
}

function hasAwkwardPair(name: string) {
  const words = phraseKey(name).split(/\s+/);
  const meaningfulWords = words.filter((word) => !["the", "and", "of", "in", "from", "under", "over", "beyond", "without", "within", "after", "before", "between", "across"].includes(word));
  if (new Set(meaningfulWords).size < meaningfulWords.length) return true;
  const waterWords = new Set(["coast", "ocean", "harbor", "pier"]);
  if (words.filter((word) => waterWords.has(word)).length > 1) return true;
  if (words.includes("coastal") && words.some((word) => waterWords.has(word))) return true;
  if (words.includes("slow") && words.some((word) => ["ocean", "coast", "pier"].includes(word))) return true;
  return false;
}

function isCleanEnough(name: string) {
  const tokens = phraseKey(name).split(/\s+/).filter(Boolean);
  return !tokens.some((token) => PROFANITY.has(token));
}

function buildAlliteration(pools: WordPools) {
  const adjectives = pools.adjectives;
  const nouns = [...pools.nouns, ...pools.symbols, ...pools.places];
  const initials = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const possible = initials.filter((initial) => {
    return adjectives.some((word) => word[0]?.toUpperCase() === initial) && nouns.some((word) => word[0]?.toUpperCase() === initial);
  });

  if (!possible.length) {
    const [first, second] = pickDistinct([...adjectives, ...nouns]);
    return `${first} ${second}`;
  }

  const initial = pick(possible);
  return `${pick(adjectives.filter((word) => word[0]?.toUpperCase() === initial))} ${pick(nouns.filter((word) => word[0]?.toUpperCase() === initial))}`;
}

function buildOneWord(options: BandNameGenerateRequest, pools: WordPools) {
  const seed = seedWords(options.seedPhrase);
  const sourcePool = [...pools.nouns, ...pools.symbols, ...pools.adjectives];
  const source = options.lockWord ? titleCase(options.lockWord) : pickFromSeed(seed, sourcePool);
  const root = squash(source);

  if (options.language === "latin-ish") {
    return `${root.replace(/[aeiou]$/i, "")}${pick(LATINISH_SUFFIXES)}`;
  }

  const rollSyllables = () => {
    const partCount = 2 + Math.floor(Math.random() * 3);
    const parts = Array.from({ length: partCount }, () => {
      if (seed.length && Math.random() < 0.25) return squash(pick(seed)).toLowerCase();
      return pick(INVENTED_SYLLABLES).toLowerCase();
    }).filter(Boolean);
    let value = dedupeDouble(parts.join(""));
    if (value.length < 5) value = dedupeDouble(`${value}${pick(INVENTED_SYLLABLES).toLowerCase()}`);
    if (Math.random() < 0.35) value = dedupeDouble(`${value}${pick(INVENTED_SUFFIXES).toLowerCase()}`);
    if (value.length < 5 || value.length > 16) return "";
    return titleCase(value);
  };

  const rollCompound = () => {
    const first = root || squash(pickFromSeed(seed, sourcePool));
    const second = squash(pick(Math.random() < 0.55 ? pools.nouns : pools.adjectives));
    if (!first || !second) return "";
    const value = titleCase(dedupeDouble(`${first}${second}`).slice(0, 16));
    return value.length >= 5 ? value : "";
  };

  if (options.language === "invented" || Math.random() < 0.55) {
    return rollSyllables() || rollCompound() || `${root}${pick(INVENTED_SUFFIXES)}`;
  }

  if (root.length < 8 || Math.random() < 0.55) return `${root}${pick(INVENTED_SUFFIXES)}`;
  return root || rollSyllables();
}

function injectLockWord(name: string, lockWord?: string) {
  if (!lockWord) return name;
  const lock = titleCase(lockWord);
  if (normalize(name).includes(normalize(lock))) return name;

  const words = name.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return `${lock} ${name}`;
  words[Math.floor(Math.random() * words.length)] = lock;
  return words.join(" ");
}

function buildRelationalPhrase(pools: WordPools, seed: string[] = [], connectorWords = RELATION_WORDS) {
  const starts = uniq([...pools.nouns, ...pools.adjectives]);
  const endings = uniq([...pools.nouns, ...pools.symbols]);
  return `${pickFromSeed(seed, starts)} ${pick(connectorWords)} ${pick(endings)}`;
}

function buildLockedName(lockWord: string, options: BandNameGenerateRequest, pools: WordPools) {
  const lock = titleCase(lockWord);
  const images = uniq([...pools.nouns, ...pools.symbols, ...pools.places]);
  const style = options.nameStyle ?? "balanced";
  const templates = [
    () => `${lock} ${pick(images)}`,
    () => `${pick(pools.places)} ${lock}`,
    () => `${pick(["The", "New", "Last"])} ${lock} ${pick(pools.symbols)}`,
    () => `${lock} ${pick(RELATION_WORDS)} ${pick(images)}`,
    () => `${lock} ${pick(BAND_TAILS)}`,
  ];

  if (style === "one-word") return { name: buildOneWord(options, pools), pattern: "locked one word" };
  if (style === "alliteration") {
    const matching = images.filter((word) => word[0]?.toLowerCase() === lock[0]?.toLowerCase());
    if (matching.length) return { name: `${lock} ${pick(matching)}`, pattern: "locked alliteration" };
  }
  if (style === "cinematic" || style === "three-word") {
    return { name: pick([templates[0], templates[2]])(), pattern: "locked cinematic phrase" };
  }
  if (style === "punchy") {
    return { name: `${pick(["Crash", "Static", "Royal", "Wired", "Charge"])} ${lock}`, pattern: "locked punchy phrase" };
  }

  return { name: pick(templates)(), pattern: "locked image phrase" };
}

function makeCandidate(options: BandNameGenerateRequest, pools: WordPools): { name: string; pattern: string } {
  const style = options.nameStyle ?? "balanced";
  const nouns = [...pools.nouns, ...pools.symbols];
  const places = [...pools.places, ...pools.nouns];
  const seed = seedWords(options.seedPhrase);

  if (options.lockWord) {
    const locked = buildLockedName(options.lockWord, options, pools);
    return { name: titleCase(locked.name.replace(/\s+/g, " ")), pattern: locked.pattern };
  }

  const builders: Record<BandNameStyle, Array<() => { name: string; pattern: string }>> = {
    balanced: [
      () => ({ name: `${pickFromSeed(seed, pools.adjectives)} ${pick(nouns)}`, pattern: "adjective + image" }),
      () => ({ name: `${pick(pools.motions)} ${pickFromSeed(seed, nouns)}`, pattern: "motion + image" }),
      () => ({ name: `${pickFromSeed(seed, nouns)} ${pick(BAND_TAILS)}`, pattern: "image + band tail" }),
      () => {
        const primary = pickFromSeed(seed, nouns);
        return { name: `${primary} ${pick(CONNECTOR_WORDS)} ${pickDifferent(nouns, primary)}`, pattern: "connector image phrase" };
      },
      () => {
        const primary = pickFromSeed(seed, pools.adjectives);
        return { name: `${primary} ${pick(RELATION_WORDS)} ${pickDifferent(nouns, primary)}`, pattern: "relational mood phrase" };
      },
      () => {
        const primary = pickFromSeed(seed, nouns);
        return { name: `${primary} ${pick(["And", "Of"])} ${pickDifferent(nouns, primary)}`, pattern: "duo connector phrase" };
      },
      () => {
        const [place, symbol] = pickDistinct([...places, ...pools.symbols]);
        return { name: `${place} ${symbol}`, pattern: "place + symbol" };
      },
    ],
    alliteration: [() => ({ name: buildAlliteration(pools), pattern: "alliteration" })],
    "one-word": [() => ({ name: buildOneWord(options, pools), pattern: "invented one word" })],
    "two-word": [
      () => {
        const [first, second] = pickDistinct([...pools.adjectives, ...nouns, ...places]);
        return { name: `${first} ${second}`, pattern: "two word contrast" };
      },
    ],
    "three-word": [
      () => ({ name: `${pick(pools.adjectives)} ${pick(pools.places)} ${pick(pools.symbols)}`, pattern: "three word image stack" }),
      () => ({ name: `${pick(pools.nouns)} ${pick(pools.motions)} ${pick(pools.places)}`, pattern: "noun + motion + place" }),
      () => ({ name: `${pick(pools.adjectives)} ${pickFromSeed(seed, nouns)} ${pick(nouns)}`, pattern: "mood + image stack" }),
    ],
    cinematic: [
      () => ({ name: buildRelationalPhrase(pools, seed, CONNECTOR_WORDS), pattern: "cinematic relational phrase" }),
      () => ({ name: `${pick(pools.adjectives)} ${pickFromSeed(seed, nouns)} ${pick(CINEMATIC_TAILS)}`, pattern: "cinematic extended title" }),
      () => ({ name: `${pick(pools.places)} ${pick(pools.symbols)}`, pattern: "cinematic location" }),
      () => ({ name: `${pick(pools.motions)} ${pickFromSeed(seed, nouns)}`, pattern: "title-like motion" }),
      () => ({ name: `Last ${pick([...pools.places, ...pools.symbols])}`, pattern: "film-title phrase" }),
    ],
    abstract: [
      () => ({ name: `${pick(pools.adjectives)} ${pick(["Algorithm", "Weather", "Index", "Paradox", "Museum", "Orbit"])}`, pattern: "abstract concept" }),
      () => ({ name: `${pick(pools.symbols)} ${pick(["Theory", "Language", "System", "Season", "Memory"])}`, pattern: "concept phrase" }),
    ],
    punchy: [
      () => ({ name: `${pick(["Super", "Royal", "Wired", "Lucky", "Crash", "Static"])} ${pick(nouns)}`, pattern: "punchy two word" }),
      () => ({ name: `${pick(pools.motions)} ${pick(nouns)}`, pattern: "verb + identity" }),
    ],
  };

  const built = pick(builders[style])();
  const name = style === "one-word" ? built.name : injectLockWord(built.name, options.lockWord);
  return { name: titleCase(name.replace(/\s+/g, " ")), pattern: built.pattern };
}

function syllableEstimate(name: string) {
  const parts = name.toLowerCase().match(/[aeiouy]+/g);
  return parts?.length ?? Math.max(1, Math.round(name.length / 5));
}

function scoreName(name: string, options: BandNameGenerateRequest): BandNameScores {
  const words = name.split(/\s+/).filter(Boolean);
  const normalizedWords = words.map(normalize);
  const length = name.replace(/\s+/g, "").length;
  const syllables = syllableEstimate(name);
  const hasAlliteration = words.length > 1 && words.every((word) => word[0]?.toLowerCase() === words[0]?.[0]?.toLowerCase());
  const hasRareWord = words.some((word) => word.length >= 8);
  const genericPenalty = GENERIC_NAMES.has(phraseKey(name)) ? 25 : 0;
  const commerciality = typeof options.commerciality === "number" ? options.commerciality : 0.55;
  const weirdness = typeof options.weirdness === "number" ? options.weirdness : options.uniqueness === "weird" ? 0.8 : options.uniqueness === "bold" ? 0.65 : 0.35;

  return {
    memorability: clampScore(58 + (words.length <= 3 ? 14 : -12) + (hasAlliteration ? 8 : 0) + (length >= 7 && length <= 18 ? 10 : -6) - genericPenalty),
    pronounceability: clampScore(72 + (syllables <= 6 ? 12 : -12) + (words.every((word) => word.length <= 11) ? 8 : -8) - weirdness * 10),
    searchDistinctiveness: clampScore(48 + (hasRareWord ? 14 : 0) + (words.length === 1 ? 8 : 0) + weirdness * 18 - genericPenalty),
    genreFit: clampScore(68 + (options.genre ? 8 : 0) + (options.vibe ? 10 : 0) + (options.seedPhrase ? 4 : 0)),
    visualIdentity: clampScore(58 + (words.length <= 3 ? 12 : -6) + (hasRareWord ? 8 : 0) + (options.themes ? 6 : 0) + weirdness * 8),
    emotionalCharge: clampScore(54 + (options.seedPhrase ? 10 : 0) + (options.vibe ? 10 : 0) + (options.tone ? 6 : 0) + weirdness * 10),
    commercialSafety: clampScore(76 - weirdness * 24 + commerciality * 14 - genericPenalty / 2),
    collisionRisk: clampScore(55 - (hasRareWord ? 12 : 0) - (words.length === 1 ? 6 : 0) + genericPenalty),
  };
}

function overallScore(scores: BandNameScores) {
  const positive =
    scores.memorability * 0.18 +
    scores.pronounceability * 0.17 +
    scores.searchDistinctiveness * 0.14 +
    scores.genreFit * 0.16 +
    scores.visualIdentity * 0.13 +
    scores.emotionalCharge * 0.12 +
    scores.commercialSafety * 0.1;
  return clampScore(positive - scores.collisionRisk * 0.08);
}

function buildTagline(name: string, pools: WordPools, options: BandNameGenerateRequest) {
  const genre = options.genre ? `${options.genre.toLowerCase()} energy` : pick(pools.textures);
  if (!options.genre) return pick(pools.taglines);
  return `${genre}: ${pick(pools.taglines)}`;
}

function buildWhy(name: string, options: BandNameGenerateRequest, scores: BandNameScores, pattern: string) {
  const strengths = [
    scores.memorability >= 75 ? "easy to remember" : "",
    scores.pronounceability >= 75 ? "clean to say out loud" : "",
    scores.visualIdentity >= 75 ? "strong on a poster or cover" : "",
    scores.searchDistinctiveness >= 70 ? "less generic in search" : "",
    options.lockWord ? `anchored by \"${options.lockWord}\"` : "",
  ].filter(Boolean);
  const suffix = strengths.length ? strengths.join(", ") : "balanced for memorability, sound, and visual identity";
  return `${name} uses a ${pattern} structure and feels ${suffix}.`;
}

function cleanOptions(options: BandNameGenerateRequest): BandNameGenerateRequest {
  return {
    ...options,
    count: Math.max(1, Math.min(50, Math.round(options.count ?? 10))),
    avoidWords: toList(options.avoidWords),
    themes: toList(options.themes),
    inspirations: toList(options.inspirations),
    tone: toList(options.tone),
    lockWord: options.lockWord?.trim().slice(0, 32),
    seedPhrase: options.seedPhrase?.trim().slice(0, 180),
    genre: options.genre?.trim().slice(0, 48),
    subgenre: options.subgenre?.trim().slice(0, 48),
  };
}

export function generateBandNames(input: BandNameGenerateRequest): BandNameGenerateResponse {
  const started = Date.now();
  const options = cleanOptions(input);
  const count = options.count ?? 10;
  const pools = buildPools(options);
  const seen = new Set<string>((options.noRepeatsInSession ? options.sessionSeen ?? [] : []).map(normalize));
  const blocked = toList(options.avoidWords);
  const copiedReferences = toList(options.inspirations).filter((word) => RESERVED_REFERENCE_WORDS.has(word.toLowerCase()));
  const ideas: BandNameIdea[] = [];
  let duplicatesRemoved = 0;
  let attempts = 0;
  const maxAttempts = count * 80;

  while (ideas.length < count && attempts < maxAttempts) {
    attempts++;
    const candidate = makeCandidate(options, pools);
    const name = candidate.name;
    const key = normalize(name);

    if (!key || key.length < 3) continue;
    if (options.clean !== false && !isCleanEnough(name)) continue;
    if (containsBlockedWord(name, [...blocked, ...copiedReferences])) continue;
    if (containsBlockedWord(name, [...RESERVED_REFERENCE_WORDS])) continue;
    if (hasAwkwardPair(name)) continue;
    if (GENERIC_NAMES.has(phraseKey(name))) continue;
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }

    seen.add(key);
    const scores = scoreName(name, options);
    ideas.push({
      name,
      tagline: options.addTagline === false ? undefined : buildTagline(name, pools, options),
      why: buildWhy(name, options, scores, candidate.pattern),
      scores,
      score: overallScore(scores),
      pattern: candidate.pattern,
    });
  }

  return {
    ideas: ideas.sort((a, b) => b.score - a.score),
    meta: {
      mode: "rule",
      duplicatesRemoved,
      latencyMs: Date.now() - started,
      attempts,
    },
  };
}

export function remixBandName(baseName: string, input: BandNameRemixRequest): BandNameGenerateResponse {
  const firstWord = baseName.split(/\s+/).find(Boolean) ?? input.lockWord;
  const direction = input.direction;
  const directionOptions =
    direction === "darker"
      ? { vibe: "dark-cinematic" as const, uniqueness: "bold" as const }
      : direction === "cleaner" || direction === "more-commercial"
        ? { uniqueness: "safe" as const, commerciality: 0.85, weirdness: 0.2 }
        : direction === "more-weird"
          ? { vibe: "experimental-weird" as const, uniqueness: "weird" as const, weirdness: 0.85 }
          : direction === "more-poetic"
            ? { nameStyle: "cinematic" as const, uniqueness: "bold" as const }
            : {};

  return generateBandNames({
    ...input,
    ...directionOptions,
    lockWord: firstWord,
    count: input.count ?? 6,
    sessionSeen: [...(input.sessionSeen ?? []), baseName],
  });
}

export function checkBandNameAvailability(name: string): BandNameAvailabilityResponse {
  const key = phraseKey(name);
  const slug = key.replace(/\s+/g, "-");
  const words = key.split(/\s+/).filter(Boolean);
  const notes: string[] = [];
  let riskLevel: "low" | "medium" | "high" = "low";

  if (!key) {
    riskLevel = "high";
    notes.push("Name is empty.");
  }
  if (GENERIC_NAMES.has(key) || words.length <= 1) {
    riskLevel = "medium";
    notes.push("This looks broad enough that a real artist collision is more likely.");
  }
  if (words.some((word) => ["beatles", "radiohead", "nirvana", "metallica", "coldplay"].includes(word))) {
    riskLevel = "high";
    notes.push("Includes a famous artist reference; choose a more ownable direction.");
  }
  if (!notes.length) {
    notes.push("No live registry was checked. Run real search, streaming, domain, social, and trademark checks before committing.");
  }

  return {
    name,
    slug,
    domain: { com: "unknown", co: "unknown", band: "unknown" },
    social: { instagram: "unknown", tiktok: "unknown", youtube: "unknown" },
    musicCollision: { riskLevel, notes },
    trademark: {
      riskLevel: "unknown",
      notes: ["Trademark status needs a jurisdiction-specific lookup before release or merch launch."],
    },
  };
}
