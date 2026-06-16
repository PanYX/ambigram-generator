import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Check,
  Clipboard,
  Download,
  Dices,
  Gauge,
  Heart,
  RefreshCcw,
  SearchCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiPost } from "@/lib/api-client";
import type {
  BandNameAvailabilityResponse,
  BandNameGenerateRequest,
  BandNameGenerateResponse,
  BandNameIdea,
  BandNameStyle,
  BandNameVibe,
} from "@/lib/band-name-types";
import { cn } from "@/lib/utils";

type FormState = Required<
  Pick<
    BandNameGenerateRequest,
    "vibe" | "nameStyle" | "language" | "clean" | "addTagline" | "noRepeatsInSession"
  >
> &
  Pick<
    BandNameGenerateRequest,
    | "genre"
    | "subgenre"
    | "lockWord"
    | "avoidWords"
    | "seedPhrase"
    | "themes"
    | "inspirations"
    | "tone"
    | "audience"
    | "eraFeel"
    | "soundTexture"
    | "pronunciation"
    | "uniqueness"
    | "geoFlavor"
  > & {
    count: number;
    commerciality: number;
    weirdness: number;
  };

const defaultForm: FormState = {
  genre: "Indie Rock",
  subgenre: "Dream Pop",
  vibe: "indie-dreamy",
  nameStyle: "balanced",
  lockWord: "",
  avoidWords: "",
  seedPhrase: "late night drive by the coast",
  language: "english",
  clean: true,
  addTagline: true,
  noRepeatsInSession: true,
  count: 10,
  themes: "ocean, neon, youth",
  inspirations: "Slowdive, M83, noir cinema",
  tone: "poetic, memorable, scene-credible",
  audience: "underground",
  eraFeel: "timeless",
  soundTexture: "hazy",
  pronunciation: "simple",
  uniqueness: "balanced",
  commerciality: 0.55,
  weirdness: 0.35,
  geoFlavor: "",
};

const vibeOptions: { value: BandNameVibe; label: string }[] = [
  { value: "indie-dreamy", label: "Indie and dreamy" },
  { value: "dark-cinematic", label: "Dark and cinematic" },
  { value: "bright-punchy", label: "Bright and punchy" },
  { value: "retro-neon", label: "Retro neon" },
  { value: "heavy-raw", label: "Heavy and raw" },
  { value: "folk-earthy", label: "Folk and earthy" },
  { value: "electronic-futuristic", label: "Electronic and futuristic" },
  { value: "experimental-weird", label: "Experimental and weird" },
];

const styleOptions: { value: BandNameStyle; label: string }[] = [
  { value: "balanced", label: "Balanced, two to three words" },
  { value: "alliteration", label: "Alliteration" },
  { value: "one-word", label: "One word" },
  { value: "two-word", label: "Two words" },
  { value: "three-word", label: "Three words" },
  { value: "cinematic", label: "Cinematic" },
  { value: "abstract", label: "Abstract" },
  { value: "punchy", label: "Punchy" },
];

const surprisePresets: Partial<FormState>[] = [
  { genre: "Post Punk", subgenre: "No Wave", vibe: "dark-cinematic", nameStyle: "cinematic", themes: "concrete, sirens, rain", weirdness: 0.58 },
  { genre: "Synth Pop", subgenre: "Retrowave", vibe: "retro-neon", nameStyle: "abstract", themes: "chrome, malls, satellites", weirdness: 0.44 },
  { genre: "Metalcore", subgenre: "Industrial", vibe: "heavy-raw", nameStyle: "punchy", themes: "furnace, wire, pressure", weirdness: 0.5 },
  { genre: "Folk", subgenre: "Americana", vibe: "folk-earthy", nameStyle: "balanced", themes: "river, porch, amber", weirdness: 0.24 },
  { genre: "Art Pop", subgenre: "Leftfield", vibe: "experimental-weird", nameStyle: "one-word", themes: "museum, weather, diagrams", weirdness: 0.82 },
];

export function BandNameTool() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [ideas, setIdeas] = useState<BandNameIdea[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<BandNameIdea[]>([]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [availability, setAvailability] = useState<Record<string, BandNameAvailabilityResponse>>({});

  useEffect(() => {
    const stored = window.localStorage.getItem("band-name-favorites");
    if (stored) setFavorites(JSON.parse(stored));
  }, []);

  useEffect(() => {
    window.localStorage.setItem("band-name-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const requestBody = useMemo<BandNameGenerateRequest>(
    () => ({
      ...form,
      count: Number(form.count),
      sessionSeen: seen,
    }),
    [form, seen]
  );

  const generateMutation = useMutation({
    mutationFn: (body: BandNameGenerateRequest) =>
      apiPost<BandNameGenerateResponse>("/api/band-name/generate", body),
    onSuccess: (data) => {
      setIdeas(data.ideas);
      setSeen((current) => [...current, ...data.ideas.map((idea) => idea.name)].slice(-300));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remixMutation = useMutation({
    mutationFn: (body: BandNameGenerateRequest & { baseName: string }) =>
      apiPost<BandNameGenerateResponse>("/api/band-name/remix", body),
    onSuccess: (data) => {
      setIdeas(data.ideas);
      setSeen((current) => [...current, ...data.ideas.map((idea) => idea.name)].slice(-300));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const availabilityMutation = useMutation({
    mutationFn: (name: string) =>
      apiPost<BandNameAvailabilityResponse>("/api/band-name/check-availability", { name }),
    onSuccess: (data) => setAvailability((current) => ({ ...current, [data.name]: data })),
    onError: (error: Error) => toast.error(error.message),
  });

  useEffect(() => {
    generateMutation.mutate(requestBody);
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function generate(count = form.count) {
    generateMutation.mutate({ ...requestBody, count });
  }

  function surprise() {
    const preset = surprisePresets[Math.floor(Math.random() * surprisePresets.length)];
    const next = { ...form, ...preset, lockWord: "", seedPhrase: "" };
    setForm(next);
    generateMutation.mutate({ ...next, count: form.count, sessionSeen: seen });
    toast.success("New vibe, new style");
  }

  function clearSession() {
    setSeen([]);
    toast.success("Session cleared");
  }

  function toggleTaglines(value: boolean) {
    update("addTagline", value);
    toast.success(value ? "Taglines on" : "Taglines off");
    if (value && !ideas.length) generateMutation.mutate({ ...requestBody, addTagline: value });
  }

  function saveIdea(idea: BandNameIdea) {
    setFavorites((current) => {
      if (current.some((item) => item.name === idea.name)) return current;
      return [idea, ...current].slice(0, 30);
    });
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  }

  function exportCsv() {
    const rows = [["Name", "Tagline", "Score", "Why"], ...ideas.map((idea) => [idea.name, idea.tagline ?? "", String(idea.score), idea.why])];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "band-name-ideas.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="tool" className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="outline" className="mb-6 gap-2 border-primary/35 bg-primary/10 text-foreground shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_18%,transparent)]">
            <Sparkles className="size-3" />
            Free band name generator
          </Badge>
          <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
            Band Name Generator
          </h1>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="h-full">
            <div className="flex h-full flex-col justify-between rounded-lg border border-primary/25 bg-card p-6 shadow-[0_0_40px_color-mix(in_oklab,var(--primary)_8%,transparent)] sm:p-8">
              <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
                Generate names that sound like a real project, not random nonsense. Pick a vibe,
                choose a style, lock in a meaningful word, then remix the best options into a shortlist.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <InfoBox title="Start with meaning" text="Use a place, memory, lyric image, color, or weather mood as the seed." />
                <InfoBox title="Then shape the sound" text="Switch between cinematic, alliteration, one-word, punchy, or abstract structures." />
              </div>
            </div>
          </div>

          <form
            className="rounded-lg border border-border bg-card p-6 sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              generate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Genre">
                <Input value={form.genre ?? ""} onChange={(event) => update("genre", event.target.value)} placeholder="Indie Rock" />
              </Field>
              <Field label="Subgenre">
                <Input value={form.subgenre ?? ""} onChange={(event) => update("subgenre", event.target.value)} placeholder="Dream Pop" />
              </Field>
              <Field label="Vibe">
                <OptionSelect
                  value={form.vibe}
                  onValueChange={(value) => update("vibe", value as BandNameVibe)}
                  options={vibeOptions}
                />
              </Field>
              <Field label="Name style">
                <OptionSelect
                  value={form.nameStyle}
                  onValueChange={(value) => update("nameStyle", value as BandNameStyle)}
                  options={styleOptions}
                />
              </Field>
              <Field label="Lock a word">
                <Input value={form.lockWord ?? ""} onChange={(event) => update("lockWord", event.target.value)} placeholder="neon, creek, midnight" />
              </Field>
              <Field label="Seed phrase">
                <Input value={form.seedPhrase ?? ""} onChange={(event) => update("seedPhrase", event.target.value)} placeholder="late night drive by the coast" />
              </Field>
              <Field label="Avoid words">
                <Input value={String(form.avoidWords ?? "")} onChange={(event) => update("avoidWords", event.target.value)} placeholder="wolf, blood, dream" />
              </Field>
              <Field label="Generate count">
                <OptionSelect
                  value={String(form.count)}
                  onValueChange={(value) => update("count", Number(value))}
                  options={[
                    { value: "10", label: "10 names" },
                    { value: "20", label: "20 names" },
                    { value: "50", label: "50 names" },
                  ]}
                />
              </Field>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <ToggleRow label="No repeats" checked={form.noRepeatsInSession} onCheckedChange={(value) => update("noRepeatsInSession", value)} />
              <ToggleRow label="Add tagline" checked={form.addTagline} onCheckedChange={toggleTaglines} />
              <ToggleRow label="Clean mode" checked={form.clean} onCheckedChange={(value) => update("clean", value)} />
            </div>

            <div className="mt-6">
              <button
                type="button"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                onClick={() => setAdvancedOpen((open) => !open)}
              >
                {advancedOpen ? "Hide advanced filters" : "Show advanced filters"}
              </button>
              {advancedOpen ? (
                <div className="mt-4 grid gap-4 rounded-lg border border-border bg-background/50 p-4 sm:grid-cols-2">
                  <Field label="Themes / imagery">
                    <Textarea value={String(form.themes ?? "")} onChange={(event) => update("themes", event.target.value)} />
                  </Field>
                  <Field label="Inspirations">
                    <Textarea value={String(form.inspirations ?? "")} onChange={(event) => update("inspirations", event.target.value)} />
                  </Field>
                  <Field label="Tone">
                    <Input value={String(form.tone ?? "")} onChange={(event) => update("tone", event.target.value)} placeholder="poetic, aggressive, minimalist" />
                  </Field>
                  <Field label="Audience">
                    <Input value={form.audience ?? ""} onChange={(event) => update("audience", event.target.value)} placeholder="mainstream, niche, festival-friendly" />
                  </Field>
                  <Field label="Era feel">
                    <Input value={form.eraFeel ?? ""} onChange={(event) => update("eraFeel", event.target.value)} placeholder="80s, Y2K, timeless" />
                  </Field>
                  <Field label="Sound texture">
                    <Input value={form.soundTexture ?? ""} onChange={(event) => update("soundTexture", event.target.value)} placeholder="soft, metallic, hazy" />
                  </Field>
                  <Field label="Commercial">
                    <input className="w-full accent-primary" type="range" min="0" max="1" step="0.05" value={form.commerciality} onChange={(event) => update("commerciality", Number(event.target.value))} />
                  </Field>
                  <Field label="Weirdness">
                    <input className="w-full accent-primary" type="range" min="0" max="1" step="0.05" value={form.weirdness} onChange={(event) => update("weirdness", Number(event.target.value))} />
                  </Field>
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={generateMutation.isPending}>
                <Sparkles className="size-4" />
                Generate {form.count} names
              </Button>
              <Button type="button" variant="outline" size="lg" className="hover:border-primary/40 hover:bg-primary/10" onClick={surprise}>
                <Dices className="size-4" />
                Surprise me
              </Button>
              <Button type="button" variant="outline" size="lg" className="hover:border-primary/40 hover:bg-primary/10" onClick={clearSession}>
                <Trash2 className="size-4" />
                Clear session
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Tip: lock a meaningful word, then switch between Cinematic and Alliteration to find names that feel intentional.
            </p>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h2 className="font-serif text-2xl">Ideas</h2>
                <p className="text-sm text-muted-foreground">{ideas.length} generated · {seen.length} in session</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => copyText(ideas.map((idea) => idea.name).join("\n"))} disabled={!ideas.length}>
                  <Clipboard className="size-3.5" />
                  Copy all
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={!ideas.length}>
                  <Download className="size-3.5" />
                  CSV
                </Button>
              </div>
            </div>
            <div className="space-y-3 p-4">
              {ideas.map((idea) => (
                <IdeaRow
                  key={idea.name}
                  idea={idea}
                  showTagline={form.addTagline}
                  favorite={favorites.some((item) => item.name === idea.name)}
                  availability={availability[idea.name]}
                  onCopy={() => copyText(idea.name)}
                  onSave={() => saveIdea(idea)}
                  onRemix={() => remixMutation.mutate({ ...requestBody, baseName: idea.name, count: 10 })}
                  onAvailability={() => availabilityMutation.mutate(idea.name)}
                />
              ))}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl">Favorites</h2>
                <span className="text-sm text-muted-foreground">{favorites.length} saved</span>
              </div>
              <div className="mt-4 space-y-3">
                {favorites.length ? (
                  favorites.map((favorite) => (
                    <div key={favorite.name} className="rounded-lg border border-border bg-background p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium">{favorite.name}</p>
                        <Button type="button" variant="ghost" size="icon-sm" onClick={() => setFavorites((items) => items.filter((item) => item.name !== favorite.name))}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      {favorite.tagline ? <p className="mt-2 text-sm text-muted-foreground">{favorite.tagline}</p> : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                    Save two to four names, then compare whether they are easy to say, searchable, and strong enough for a logo.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="font-serif text-2xl">Quick prompts</h2>
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                <p>Describe the band in three images: a place, a color, and a weather mood.</p>
                <p>Generate 50 to 200 ideas, shortlist 10, check availability, then test the final 3 out loud.</p>
                <p>Remix winners until the result feels like something you can own, not just a clever phrase.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function InfoBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-primary/20 bg-background/60 p-4">
      <h2 className="font-medium">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-2">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function OptionSelect({
  value,
  options,
  onValueChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value;

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-10 w-full rounded-lg bg-background px-3 text-base shadow-none">
        <span data-slot="select-value" className="block truncate">
          {selectedLabel}
        </span>
      </SelectTrigger>
      <SelectContent className="rounded-xl p-1 shadow-lg ring-border/80">
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="min-h-7 rounded-md px-2.5 py-1.5 pr-8 text-sm"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ToggleRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2">
      <span className="text-sm font-medium">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function IdeaRow({
  idea,
  showTagline,
  favorite,
  availability,
  onCopy,
  onSave,
  onRemix,
  onAvailability,
}: {
  idea: BandNameIdea;
  showTagline: boolean;
  favorite: boolean;
  availability?: BandNameAvailabilityResponse;
  onCopy: () => void;
  onSave: () => void;
  onRemix: () => void;
  onAvailability: () => void;
}) {
  const topScores = [
    ["Memory", idea.scores.memorability],
    ["Say", idea.scores.pronounceability],
    ["Fit", idea.scores.genreFit],
  ];

  return (
    <div className="rounded-lg border border-border bg-background p-4 transition-colors hover:border-foreground/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-2xl leading-tight">{idea.name}</h3>
            <Badge variant="secondary" className="gap-1">
              <Gauge className="size-3" />
              {idea.score}
            </Badge>
          </div>
          {showTagline && idea.tagline ? <p className="mt-2 text-sm text-muted-foreground">Tagline: {idea.tagline}</p> : null}
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{idea.why}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onCopy}>
            <Clipboard className="size-3.5" />
            Copy
          </Button>
          <Button type="button" variant={favorite ? "secondary" : "outline"} size="sm" onClick={onSave}>
            <Heart className={cn("size-3.5", favorite ? "fill-current" : "")} />
            Save
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onRemix}>
            <RefreshCcw className="size-3.5" />
            Remix
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onAvailability}>
            <SearchCheck className="size-3.5" />
            Check
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {topScores.map(([label, value]) => (
          <div key={label} className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{label}</span>
              <span>{value}</span>
            </div>
            <Progress value={Number(value)} />
          </div>
        ))}
      </div>
      {availability ? (
        <div className="mt-4 rounded-lg border border-border bg-card p-3 text-sm">
          <div className="flex items-center gap-2 font-medium">
            <Check className="size-4" />
            Collision risk: {availability.musicCollision.riskLevel}
          </div>
          <p className="mt-1 text-muted-foreground">{availability.musicCollision.notes[0]}</p>
        </div>
      ) : null}
    </div>
  );
}
