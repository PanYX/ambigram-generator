import { forwardRef, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Download,
  FlipHorizontal2,
  ImageDown,
  RefreshCcw,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type AmbigramType = "rotational" | "mirror";
type CaseMode = "original" | "uppercase" | "lowercase";
type FontStyleId = "blackletter" | "serif" | "script" | "geometric" | "inline";

interface FontStyle {
  id: FontStyleId;
  label: string;
  family: string;
  weight: number;
  description: string;
  slant: number;
  flourish: boolean;
}

interface AmbigramSettings {
  text: string;
  type: AmbigramType;
  fontStyle: FontStyleId;
  fontSize: number;
  letterSpacing: number;
  caseMode: CaseMode;
  textColor: string;
  backgroundColor: string;
  transparent: boolean;
  strokeEnabled: boolean;
  strokeWidth: number;
  strokeColor: string;
  shadowEnabled: boolean;
  overlapEnabled: boolean;
}

interface GlyphSlot {
  main: string;
  paired: string;
  compatible: boolean;
}

const fontStyles: FontStyle[] = [
  {
    id: "blackletter",
    label: "Gothic blackletter",
    family: '"Libre Baskerville", Georgia, serif',
    weight: 700,
    description: "Heavy contrast, best for tattoo-style first drafts.",
    slant: -8,
    flourish: false,
  },
  {
    id: "serif",
    label: "Decorative serif",
    family: '"Libre Baskerville", Georgia, serif',
    weight: 700,
    description: "Readable and balanced for logos or simple name art.",
    slant: 0,
    flourish: false,
  },
  {
    id: "script",
    label: "Calligraphic script",
    family: '"Brush Script MT", "Snell Roundhand", cursive',
    weight: 600,
    description: "Loose curves help hide difficult letter transitions.",
    slant: -14,
    flourish: true,
  },
  {
    id: "geometric",
    label: "Geometric caps",
    family: 'Inter, Arial, sans-serif',
    weight: 800,
    description: "Clean shapes for monograms, emblems, and wordmarks.",
    slant: 0,
    flourish: false,
  },
  {
    id: "inline",
    label: "Inline ornamental",
    family: '"Libre Baskerville", Georgia, serif',
    weight: 700,
    description: "Layered strokes make the paired letters easier to see.",
    slant: -4,
    flourish: true,
  },
];

const defaultSettings: AmbigramSettings = {
  text: "Ambigram",
  type: "rotational",
  fontStyle: "blackletter",
  fontSize: 78,
  letterSpacing: -5,
  caseMode: "original",
  textColor: "#1b1b16",
  backgroundColor: "#fbfaf6",
  transparent: false,
  strokeEnabled: true,
  strokeWidth: 1.2,
  strokeColor: "#1b1b16",
  shadowEnabled: true,
  overlapEnabled: true,
};

const compatibilityPairs = new Set([
  "aa",
  "bb",
  "bd",
  "bq",
  "dd",
  "dp",
  "ee",
  "gg",
  "hh",
  "ii",
  "ll",
  "mn",
  "mw",
  "nn",
  "nu",
  "oo",
  "pq",
  "pp",
  "qq",
  "ss",
  "uu",
  "un",
  "ww",
  "wm",
  "xx",
  "zz",
  "69",
  "96",
  "00",
  "11",
  "88",
]);

const examples = ["love faith", "family forever", "dream", "sator", "nolan", "mom wow"];

export function AmbigramTool() {
  const [settings, setSettings] = useState(defaultSettings);
  const [previewTransform, setPreviewTransform] = useState<"normal" | "flipped">("normal");
  const svgRef = useRef<SVGSVGElement>(null);

  const fontStyle = useMemo(
    () => fontStyles.find((style) => style.id === settings.fontStyle) ?? fontStyles[0],
    [settings.fontStyle]
  );

  const prepared = useMemo(() => prepareAmbigram(settings), [settings]);
  const score = useMemo(() => getCompatibilityScore(prepared.slots, prepared.words), [prepared]);
  const canvas = useMemo(
    () => getCanvasMetrics(prepared.slots.length, settings.fontSize, settings.letterSpacing),
    [prepared.slots.length, settings.fontSize, settings.letterSpacing]
  );

  function update<K extends keyof AmbigramSettings>(key: K, value: AmbigramSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function reset() {
    setSettings(defaultSettings);
    setPreviewTransform("normal");
  }

  function rotatePreview() {
    setPreviewTransform((current) => (current === "normal" ? "flipped" : "normal"));
  }

  async function downloadPng() {
    const svg = svgRef.current;
    if (!svg) return;

    const cloned = svg.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute("width", String(canvas.width));
    cloned.setAttribute("height", String(canvas.height));
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const svgBlob = new Blob([new XMLSerializer().serializeToString(cloned)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const exportCanvas = document.createElement("canvas");
      const scale = 2;
      exportCanvas.width = canvas.width * scale;
      exportCanvas.height = canvas.height * scale;
      const context = exportCanvas.getContext("2d");
      if (!context) return;
      context.scale(scale, scale);
      if (!settings.transparent) {
        context.fillStyle = settings.backgroundColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0);
      const link = document.createElement("a");
      link.download = `${prepared.words.join("-") || "ambigram"}.png`;
      link.href = exportCanvas.toDataURL("image/png");
      link.click();
      URL.revokeObjectURL(url);
      toast.success("PNG downloaded");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error("Could not export this preview");
    };
    image.src = url;
  }

  return (
    <section id="tool" className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className="mb-6 gap-2 border-primary/35 bg-primary/10 text-foreground shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
          >
            <Sparkles className="size-3" />
            Free ambigram generator
          </Badge>
          <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
            Ambigram Generator
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Create rotational and mirror word art for tattoo ideas, logo sketches,
            personal gifts, and typographic experiments.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <form
            className="rounded-lg border border-border bg-card p-6 shadow-[0_0_40px_color-mix(in_oklab,var(--primary)_7%,transparent)] sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              setPreviewTransform("normal");
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl tracking-tight">Customize your ambigram</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Use one word, or two words separated by a space. Equal-length pairs usually work best.
                </p>
              </div>
              <Button type="button" variant="outline" size="icon" onClick={reset} aria-label="Reset settings">
                <RefreshCcw className="size-4" />
              </Button>
            </div>

            <div className="mt-6 space-y-5">
              <Field label="Enter text">
                <Input
                  value={settings.text}
                  onChange={(event) => update("text", event.target.value)}
                  placeholder="Enter one or two words"
                  className="h-12 text-base"
                />
              </Field>

              <Field label="Ambigram type">
                <div className="grid grid-cols-2 gap-2">
                  <SegmentButton
                    active={settings.type === "rotational"}
                    onClick={() => update("type", "rotational")}
                    icon={<RotateCcw className="size-4" />}
                  >
                    180° rotational
                  </SegmentButton>
                  <SegmentButton
                    active={settings.type === "mirror"}
                    onClick={() => update("type", "mirror")}
                    icon={<FlipHorizontal2 className="size-4" />}
                  >
                    Mirror
                  </SegmentButton>
                </div>
              </Field>

              <Field label="Font style">
                <OptionSelect
                  value={settings.fontStyle}
                  options={fontStyles.map((style) => ({ value: style.id, label: style.label }))}
                  onValueChange={(value) => update("fontStyle", value as FontStyleId)}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">{fontStyle.description}</p>
              </Field>

              <SliderField
                label={`Font size: ${settings.fontSize}px`}
                min={48}
                max={132}
                step={1}
                value={settings.fontSize}
                onChange={(value) => update("fontSize", value)}
              />

              <SliderField
                label={`Letter spacing: ${settings.letterSpacing}px`}
                min={-18}
                max={18}
                step={1}
                value={settings.letterSpacing}
                onChange={(value) => update("letterSpacing", value)}
                hint="Negative values overlap letters and usually make the illusion stronger."
              />

              <Field label="Case sensitivity">
                <div className="grid grid-cols-3 gap-2">
                  {(["original", "uppercase", "lowercase"] as const).map((mode) => (
                    <SegmentButton
                      key={mode}
                      active={settings.caseMode === mode}
                      onClick={() => update("caseMode", mode)}
                    >
                      {mode}
                    </SegmentButton>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Try lowercase for pairs like n/u and m/w; try uppercase for logo-style marks.
                </p>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField
                  label="Text color"
                  value={settings.textColor}
                  onChange={(value) => update("textColor", value)}
                />
                <ColorField
                  label="Background color"
                  value={settings.backgroundColor}
                  onChange={(value) => update("backgroundColor", value)}
                />
              </div>

              <div className="rounded-lg border border-border bg-background/60 p-4">
                <h3 className="font-medium">Advanced effects</h3>
                <div className="mt-4 space-y-4">
                  <CheckRow
                    label="Enable text stroke"
                    checked={settings.strokeEnabled}
                    onCheckedChange={(checked) => update("strokeEnabled", checked)}
                  />
                  {settings.strokeEnabled ? (
                    <div className="grid gap-4 sm:grid-cols-[1fr_0.9fr]">
                      <SliderField
                        label={`Stroke width: ${settings.strokeWidth}px`}
                        min={0.5}
                        max={5}
                        step={0.1}
                        value={settings.strokeWidth}
                        onChange={(value) => update("strokeWidth", value)}
                      />
                      <ColorField
                        label="Stroke color"
                        value={settings.strokeColor}
                        onChange={(value) => update("strokeColor", value)}
                      />
                    </div>
                  ) : null}
                  <CheckRow
                    label="Enable overlap blend"
                    checked={settings.overlapEnabled}
                    onCheckedChange={(checked) => update("overlapEnabled", checked)}
                  />
                  <CheckRow
                    label="Enable soft shadow"
                    checked={settings.shadowEnabled}
                    onCheckedChange={(checked) => update("shadowEnabled", checked)}
                  />
                  <CheckRow
                    label="Transparent background for PNG"
                    checked={settings.transparent}
                    onCheckedChange={(checked) => update("transparent", checked)}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Button type="button" size="lg" onClick={rotatePreview}>
                  {settings.type === "rotational" ? <RotateCcw className="size-4" /> : <FlipHorizontal2 className="size-4" />}
                  {settings.type === "rotational" ? "Rotate 180°" : "Mirror preview"}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={downloadPng}>
                  <ImageDown className="size-4" />
                  Download PNG
                </Button>
              </div>
            </div>
          </form>

          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-serif text-3xl tracking-tight">Ambigram preview</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Click the artwork or use the transform button to test the second reading.
                  </p>
                </div>
                <CompatibilityBadge score={score} />
              </div>

              <button
                type="button"
                className="mt-6 w-full overflow-hidden rounded-lg border border-border bg-background p-4 transition-colors hover:bg-muted/40"
                onClick={rotatePreview}
              >
                <div
                  className={cn(
                    "mx-auto flex min-h-64 max-w-full items-center justify-center transition-transform duration-500",
                    previewTransform === "flipped" && settings.type === "rotational" ? "rotate-180" : "",
                    previewTransform === "flipped" && settings.type === "mirror" ? "scale-x-[-1]" : ""
                  )}
                >
                  <AmbigramSvg
                    ref={svgRef}
                    settings={settings}
                    fontStyle={fontStyle}
                    slots={prepared.slots}
                    canvas={canvas}
                  />
                </div>
              </button>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Stat label="Words" value={prepared.words.length > 1 ? "Two-name" : "Single word"} />
                <Stat label="Fit" value={score.label} />
                <Stat label="Pairs" value={`${prepared.slots.filter((slot) => slot.compatible).length}/${prepared.slots.length}`} />
              </div>

              <div className="mt-5 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">Result note:</span> this generator builds an
                overlapped letter-pair sketch. It is stronger than plain decorative text, but professional
                tattoo or logo work may still need hand refinement.
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
              <h2 className="font-serif text-3xl tracking-tight">How it works</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ["1", "Enter your text", "Use one word, or two equal-length words for a word-to-word transformation."],
                  ["2", "Choose the view", "Select rotational for upside-down reading or mirror for horizontal reflection."],
                  ["3", "Tune the style", "Adjust font, spacing, stroke, colors, and overlap until the forms merge."],
                  ["4", "Export the sketch", "Download a transparent PNG for tattoo references, mockups, or design refinement."],
                ].map(([number, title, text]) => (
                  <div key={number} className="rounded-lg border border-border bg-background/60 p-4">
                    <div className="flex gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                        {number}
                      </span>
                      <div>
                        <h3 className="font-medium">{title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Wand2 className="size-4 text-primary" />
                <h2 className="font-serif text-2xl tracking-tight">Try a quick example</h2>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <Button
                    key={example}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      update("text", example);
                      setPreviewTransform("normal");
                    }}
                  >
                    {example}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const AmbigramSvg = forwardRef<SVGSVGElement, {
  settings: AmbigramSettings;
  fontStyle: FontStyle;
  slots: GlyphSlot[];
  canvas: { width: number; height: number; slotWidth: number; baseline: number };
}>(({ settings, fontStyle, slots, canvas }, ref) => {
  const startX = (canvas.width - slots.length * canvas.slotWidth) / 2 + canvas.slotWidth / 2;
  const transformGlyph =
    settings.type === "rotational"
      ? (x: number) => `rotate(180 ${x} ${canvas.baseline})`
      : (x: number) => `translate(${2 * x} 0) scale(-1 1)`;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${canvas.width} ${canvas.height}`}
      width="100%"
      height="100%"
      role="img"
      aria-label="Generated ambigram preview"
      style={{ maxWidth: `${canvas.width}px`, maxHeight: `${canvas.height}px` }}
    >
      {!settings.transparent ? (
        <rect width={canvas.width} height={canvas.height} rx="18" fill={settings.backgroundColor} />
      ) : null}
      {fontStyle.flourish ? (
        <g fill="none" stroke={settings.textColor} strokeOpacity="0.18" strokeWidth="2">
          <path
            d={`M ${Math.max(24, startX - canvas.slotWidth * 0.6)} ${canvas.baseline + 34} C ${canvas.width * 0.28} ${canvas.baseline - 18}, ${canvas.width * 0.72} ${canvas.baseline + 74}, ${Math.min(canvas.width - 24, startX + slots.length * canvas.slotWidth)} ${canvas.baseline + 18}`}
          />
          <path
            d={`M ${Math.max(24, startX - canvas.slotWidth * 0.2)} ${canvas.baseline - 70} C ${canvas.width * 0.32} ${canvas.baseline - 34}, ${canvas.width * 0.68} ${canvas.baseline - 104}, ${Math.min(canvas.width - 24, startX + slots.length * canvas.slotWidth - canvas.slotWidth * 0.4)} ${canvas.baseline - 58}`}
          />
        </g>
      ) : null}
      <g
        fontFamily={fontStyle.family}
        fontSize={settings.fontSize}
        fontWeight={fontStyle.weight}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ paintOrder: "stroke fill", fontVariantLigatures: "none" }}
      >
        {settings.shadowEnabled ? (
          <g fill="black" opacity="0.08" transform="translate(4 7)">
            {slots.map((slot, index) => {
              const x = startX + index * canvas.slotWidth;
              return (
                <text key={`shadow-${index}`} x={x} y={canvas.baseline} transform={`skewX(${fontStyle.slant})`}>
                  {slot.main}
                </text>
              );
            })}
          </g>
        ) : null}
        {slots.map((slot, index) => {
          const x = startX + index * canvas.slotWidth;
          const strokeProps = settings.strokeEnabled
            ? { stroke: settings.strokeColor, strokeWidth: settings.strokeWidth }
            : {};

          return (
            <g key={`${slot.main}-${slot.paired}-${index}`}>
              <text
                x={x}
                y={canvas.baseline}
                fill={settings.textColor}
                transform={`skewX(${fontStyle.slant})`}
                {...strokeProps}
              >
                {slot.main}
              </text>
              {settings.overlapEnabled && slot.paired.trim() ? (
                <text
                  x={x}
                  y={canvas.baseline}
                  fill={settings.textColor}
                  fillOpacity={slot.compatible ? 0.26 : 0.09}
                  stroke={settings.strokeEnabled ? settings.strokeColor : "none"}
                  strokeWidth={settings.strokeEnabled ? settings.strokeWidth * (slot.compatible ? 0.45 : 0.25) : 0}
                  transform={`${transformGlyph(x)} skewX(${fontStyle.slant * -0.6})`}
                >
                  {slot.paired}
                </text>
              ) : null}
              {settings.fontStyle === "inline" ? (
                <text
                  x={x}
                  y={canvas.baseline}
                  fill="none"
                  stroke={settings.backgroundColor}
                  strokeWidth={Math.max(1, settings.strokeWidth)}
                  strokeOpacity="0.8"
                  fontSize={settings.fontSize * 0.72}
                  transform={`skewX(${fontStyle.slant})`}
                >
                  {slot.main}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
});

AmbigramSvg.displayName = "AmbigramSvg";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function SegmentButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      className={cn("h-auto justify-center gap-2 whitespace-normal py-2 text-sm", !active && "bg-background")}
      onClick={onClick}
    >
      {icon}
      {children}
    </Button>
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
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-11 w-full rounded-lg bg-background px-3 text-base shadow-none">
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

function SliderField({
  label,
  hint,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={label}>
      <input
        className="w-full accent-primary"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </Field>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="size-9 rounded-md border border-border bg-transparent"
          aria-label={label}
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 border-0 bg-transparent p-0 font-mono shadow-none focus-visible:ring-0"
        />
      </div>
    </Field>
  );
}

function CheckRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(Boolean(value))} />
      <span>{label}</span>
    </label>
  );
}

function CompatibilityBadge({ score }: { score: { value: number; label: string; detail: string } }) {
  return (
    <div className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">{score.label}</span>
        <span className="font-mono text-primary">{score.value}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${score.value}%` }} />
      </div>
      <p className="mt-2 max-w-52 text-xs leading-relaxed text-muted-foreground">{score.detail}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-3">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}

function prepareAmbigram(settings: AmbigramSettings) {
  const cleaned = settings.text
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = (cleaned || "Ambigram").split(" ").slice(0, 2).map((word) => applyCase(word, settings.caseMode));
  const source = words[0] || "Ambigram";
  const target = words[1] || source;
  const length = Math.max(source.length, target.length);

  const slots: GlyphSlot[] = Array.from({ length }, (_, index) => {
    const main = source[index] ?? "";
    const paired = target[target.length - 1 - index] ?? "";
    return {
      main: main || paired || " ",
      paired,
      compatible: isCompatible(main, paired),
    };
  });

  return { words, slots };
}

function applyCase(word: string, mode: CaseMode) {
  if (mode === "uppercase") return word.toUpperCase();
  if (mode === "lowercase") return word.toLowerCase();
  return word;
}

function isCompatible(a: string, b: string) {
  if (!a || !b) return false;
  const pair = `${a.toLowerCase()}${b.toLowerCase()}`;
  const reverse = `${b.toLowerCase()}${a.toLowerCase()}`;
  return compatibilityPairs.has(pair) || compatibilityPairs.has(reverse) || a.toLowerCase() === b.toLowerCase();
}

function getCompatibilityScore(slots: GlyphSlot[], words: string[]) {
  const compatible = slots.filter((slot) => slot.compatible).length;
  const pairScore = slots.length ? compatible / slots.length : 0;
  const lengthMatch = words.length === 1 || words[0]?.length === words[1]?.length;
  const lengthScore = slots.length <= 10 ? 1 : slots.length <= 14 ? 0.82 : 0.62;
  const value = Math.round(Math.min(96, Math.max(24, 28 + pairScore * 42 + lengthScore * 18 + (lengthMatch ? 8 : -8))));

  if (value >= 76) {
    return {
      value,
      label: "Strong fit",
      detail: "The letter pairs are friendly for a clean ambigram sketch.",
    };
  }
  if (value >= 56) {
    return {
      value,
      label: "Workable fit",
      detail: "Readable as a draft; use overlap, stroke, or a shorter word for improvement.",
    };
  }
  return {
    value,
    label: "Experimental",
    detail: "This word needs more hand lettering or a different paired word.",
  };
}

function getCanvasMetrics(slotCount: number, fontSize: number, letterSpacing: number) {
  const slotWidth = Math.max(fontSize * 0.48, fontSize * 0.7 + letterSpacing);
  const width = Math.round(Math.max(620, slotCount * slotWidth + 120));
  const height = Math.round(Math.max(250, fontSize * 2.7));
  return {
    width,
    height,
    slotWidth,
    baseline: height / 2,
  };
}
