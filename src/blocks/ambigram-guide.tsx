import { BadgeCheck, FileWarning, Gem, Layers3, PenTool, RotateCcw, Scale, Sparkles } from "lucide-react";

const guideSections = [
  {
    id: "what-is",
    title: "What is an ambigram?",
    body: [
      "An ambigram is typographic art designed so a word stays readable after a change in perspective, such as a 180-degree rotation, a mirror reflection, or a shift between foreground and negative space.",
      "A generator is best treated as a fast sketching tool. It helps you test whether a name has visual potential before you spend time on custom lettering, tattoo refinement, or vector logo work.",
    ],
  },
  {
    id: "best-words",
    title: "Which words work best?",
    body: [
      "Short words, balanced letter shapes, and pairs like m/w, n/u, b/q, p/d, o/o, s/s, x/x, and 6/9 usually produce stronger first drafts.",
      "Two-name ambigrams are easiest when both words have the same length. Different lengths can still be explored, but they usually need multi-letter ligatures and manual redrawing.",
    ],
  },
  {
    id: "limitations",
    title: "Why generators are not always perfect",
    body: [
      "A true ambigram is made from specially designed letterforms, not just a normal font turned upside down. The generator overlaps paired letters so you can see the intended transformation, but some words will still need custom drawing.",
      "Use the compatibility score as a practical warning system. If the score is low, try a shorter word, switch case, reduce letter spacing, or choose a more decorative style that can hide distortion.",
    ],
  },
  {
    id: "export",
    title: "How to use the exported PNG",
    body: [
      "Transparent PNG export is useful for tattoo references, mockups, social posts, stickers, posters, and early logo directions. It is a visual draft, not a trademark-ready brand asset.",
      "For production use, trace the best result into vector paths, clean the counters and terminals, then test readability at small sizes and after rotation or reflection.",
    ],
  },
];

const ambigramTypes = [
  {
    icon: RotateCcw,
    title: "Rotational",
    text: "Reads again when flipped upside down. This is the classic tattoo and gift format.",
  },
  {
    icon: Scale,
    title: "Mirror",
    text: "Reads through a horizontal reflection, useful for logos, glass, and symbolic marks.",
  },
  {
    icon: Layers3,
    title: "Symbiotogram",
    text: "Transforms one word into another, often used for paired names or dual meanings.",
  },
  {
    icon: Gem,
    title: "Totem",
    text: "Stacks letters into a compact vertical emblem with strong symmetry.",
  },
  {
    icon: Sparkles,
    title: "Figure-ground",
    text: "Uses negative space between strokes to imply a second reading.",
  },
  {
    icon: PenTool,
    title: "Chain",
    text: "Repeats a word around a circle or pattern for decorative motifs.",
  },
];

const workflow = [
  "Write the word normally, then write the target reading in reverse order below it.",
  "Map letter pairs and mark easy transformations such as n/u, m/w, b/q, p/d, and o/o.",
  "Choose a style that tolerates distortion: gothic, script, decorative serif, or heavy display.",
  "Build a simple skeleton first, then add terminals, swashes, shadows, and overlap.",
  "Rotate or mirror the result repeatedly and fix the weakest pair instead of redrawing everything.",
];

const faqs = [
  {
    question: "Can any word become an ambigram?",
    answer:
      "Most words can be explored, but not every word produces a clean automatic result. Short and symmetric words usually work best.",
  },
  {
    question: "Can I use this for tattoo ideas?",
    answer:
      "Yes, use it as a reference sketch. Before getting tattooed, ask the artist to redraw the final linework for placement, scale, and readability.",
  },
  {
    question: "Can I use generated ambigrams commercially?",
    answer:
      "Use exports as drafts or personal artwork unless you have reviewed the font, trademark, and brand requirements. Commercial logos usually need custom vector lettering.",
  },
  {
    question: "Why does a result look better in lowercase?",
    answer:
      "Lowercase letters often share curves and stems. For example, n/u and m/w are easier to rotate than many uppercase pairings.",
  },
];

export function AmbigramGuide() {
  return (
    <section id="guide" className="px-4 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.75fr_1.25fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-medium uppercase tracking-wider text-primary">Ambigram guide</p>
          <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
            From quick sketch to usable word art
          </h2>
          <p className="mt-4 text-muted-foreground">
            The tool gives you a fast visual test. The guide explains where ambigrams work, why
            some words fail, and how to refine a promising result.
          </p>
          <nav className="mt-6 space-y-2">
            {guideSections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-12">
          {guideSections.map((section) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <h3 className="font-serif text-3xl tracking-tight">{section.title}</h3>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}

          <article className="rounded-lg border border-primary/25 bg-primary/5 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-1 size-5 text-primary" />
              <div>
                <h3 className="font-serif text-3xl tracking-tight">Why the illusion works</h3>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  Ambigrams rely on visual perception. Your brain fills missing parts, recognizes
                  symmetry, and interprets repeated curves as letters even when the shapes are
                  distorted. That is why spacing, overlap, and stroke contrast matter as much as the
                  exact font.
                </p>
              </div>
            </div>
          </article>

          <article>
            <h3 className="font-serif text-3xl tracking-tight">Common ambigram types</h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ambigramTypes.map((type) => (
                <div key={type.title} className="rounded-lg border border-border bg-card p-5">
                  <type.icon className="size-5 text-primary" />
                  <h4 className="mt-4 font-medium">{type.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{type.text}</p>
                </div>
              ))}
            </div>
          </article>

          <article>
            <h3 className="font-serif text-3xl tracking-tight">Manual refinement workflow</h3>
            <div className="mt-6 space-y-3">
              {workflow.map((item, index) => (
                <div key={item} className="flex gap-4 rounded-lg border border-border bg-card p-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <p className="leading-relaxed text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <FileWarning className="mt-1 size-5 text-primary" />
              <div>
                <h3 className="font-serif text-3xl tracking-tight">Licensing and commercial use</h3>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  Personal projects, tattoo references, and design exploration are the natural use cases
                  for generated exports. If the result will become a brand mark, product logo, or
                  trademarked asset, rebuild it as original vector lettering and review the license
                  requirements for any typeface used in the final design.
                </p>
              </div>
            </div>
          </article>

          <article>
            <h3 className="font-serif text-3xl tracking-tight">FAQ</h3>
            <div className="mt-6 grid gap-4">
              {faqs.map((faq) => (
                <div key={faq.question} className="rounded-lg border border-border bg-card p-5">
                  <h4 className="font-medium">{faq.question}</h4>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
