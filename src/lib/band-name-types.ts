export type BandNameVibe =
  | "indie-dreamy"
  | "dark-cinematic"
  | "bright-punchy"
  | "retro-neon"
  | "heavy-raw"
  | "folk-earthy"
  | "electronic-futuristic"
  | "experimental-weird";

export type BandNameStyle =
  | "balanced"
  | "alliteration"
  | "one-word"
  | "two-word"
  | "three-word"
  | "cinematic"
  | "abstract"
  | "punchy";

export type BandNameLanguage =
  | "english"
  | "bilingual"
  | "invented"
  | "latin-ish";

export interface BandNameScores {
  memorability: number;
  pronounceability: number;
  searchDistinctiveness: number;
  genreFit: number;
  visualIdentity: number;
  emotionalCharge: number;
  commercialSafety: number;
  collisionRisk: number;
}

export interface BandNameIdea {
  name: string;
  tagline?: string;
  why: string;
  scores: BandNameScores;
  score: number;
  pattern: string;
}

export interface BandNameGenerateRequest {
  count?: number;
  genre?: string;
  subgenre?: string;
  vibe?: BandNameVibe;
  nameStyle?: BandNameStyle;
  lockWord?: string;
  avoidWords?: string[] | string;
  seedPhrase?: string;
  language?: BandNameLanguage;
  clean?: boolean;
  addTagline?: boolean;
  noRepeatsInSession?: boolean;
  sessionSeen?: string[];
  themes?: string[] | string;
  inspirations?: string[] | string;
  tone?: string[] | string;
  audience?: string;
  eraFeel?: string;
  soundTexture?: string;
  pronunciation?: "simple" | "distinctive" | "international";
  uniqueness?: "safe" | "balanced" | "bold" | "weird";
  commerciality?: number;
  weirdness?: number;
  geoFlavor?: string;
}

export interface BandNameGenerateResponse {
  ideas: BandNameIdea[];
  meta: {
    mode: "rule";
    duplicatesRemoved: number;
    latencyMs: number;
    attempts: number;
  };
}

export interface BandNameRemixRequest extends BandNameGenerateRequest {
  baseName: string;
  direction?: "darker" | "cleaner" | "more-poetic" | "more-commercial" | "more-weird";
}

export interface BandNameAvailabilityResponse {
  name: string;
  slug: string;
  domain: {
    com: "unknown";
    co: "unknown";
    band: "unknown";
  };
  social: {
    instagram: "unknown";
    tiktok: "unknown";
    youtube: "unknown";
  };
  musicCollision: {
    riskLevel: "low" | "medium" | "high";
    notes: string[];
  };
  trademark: {
    riskLevel: "unknown";
    notes: string[];
  };
}
