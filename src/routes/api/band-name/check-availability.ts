import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { checkBandNameAvailability } from "@/modules/band-name/service";
import { respData, respErr } from "@/lib/resp";

const availabilitySchema = z.object({
  name: z.string().min(1).max(80),
});

async function POST({ request }: { request: Request }) {
  const body = await request.json().catch(() => null);
  const parsed = availabilitySchema.safeParse(body);
  if (!parsed.success) return respErr("Invalid availability request");

  return respData(checkBandNameAvailability(parsed.data.name));
}

export const Route = createFileRoute("/api/band-name/check-availability")({
  server: {
    handlers: { POST },
  },
});
