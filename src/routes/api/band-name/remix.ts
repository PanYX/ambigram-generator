import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { remixBandName } from "@/modules/band-name/service";
import { respData, respErr } from "@/lib/resp";

const listSchema = z.union([z.string(), z.array(z.string())]).optional();

const remixSchema = z.object({
  baseName: z.string().min(1).max(80),
  direction: z.enum(["darker", "cleaner", "more-poetic", "more-commercial", "more-weird"]).optional(),
  count: z.number().int().min(1).max(20).optional(),
  genre: z.string().max(48).optional(),
  subgenre: z.string().max(48).optional(),
  vibe: z.enum([
    "indie-dreamy",
    "dark-cinematic",
    "bright-punchy",
    "retro-neon",
    "heavy-raw",
    "folk-earthy",
    "electronic-futuristic",
    "experimental-weird",
  ]).optional(),
  nameStyle: z.enum([
    "balanced",
    "alliteration",
    "one-word",
    "two-word",
    "three-word",
    "cinematic",
    "abstract",
    "punchy",
  ]).optional(),
  avoidWords: listSchema,
  seedPhrase: z.string().max(180).optional(),
  language: z.enum(["english", "bilingual", "invented", "latin-ish"]).optional(),
  clean: z.boolean().optional(),
  addTagline: z.boolean().optional(),
  noRepeatsInSession: z.boolean().optional(),
  sessionSeen: z.array(z.string().max(80)).max(300).optional(),
  themes: listSchema,
  inspirations: listSchema,
  tone: listSchema,
  audience: z.string().max(48).optional(),
  eraFeel: z.string().max(48).optional(),
  soundTexture: z.string().max(48).optional(),
  pronunciation: z.enum(["simple", "distinctive", "international"]).optional(),
  uniqueness: z.enum(["safe", "balanced", "bold", "weird"]).optional(),
  commerciality: z.number().min(0).max(1).optional(),
  weirdness: z.number().min(0).max(1).optional(),
  geoFlavor: z.string().max(48).optional(),
});

async function POST({ request }: { request: Request }) {
  const body = await request.json().catch(() => null);
  const parsed = remixSchema.safeParse(body);
  if (!parsed.success) return respErr("Invalid band name remix request");

  return respData(remixBandName(parsed.data.baseName, parsed.data));
}

export const Route = createFileRoute("/api/band-name/remix")({
  server: {
    handlers: { POST },
  },
});
