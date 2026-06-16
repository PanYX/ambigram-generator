const sections = [
  {
    id: "why",
    title: "Why your band name matters",
    body: [
      "Your name is the fastest way people identify you. It is what gets typed into search bars, printed on posters, spoken on stage, and shared in group chats.",
      "A strong name has two jobs: it sounds good out loud, and it holds up on a screen. If you care about discovery, it is also a practical SEO and streaming-platform decision.",
    ],
  },
  {
    id: "good-name",
    title: "What makes a good band name",
    body: [
      "Good names are recognizable, searchable, and easy to say. A fan should be able to hear it once in a loud room and still spell it well enough to find you later.",
      "The mood should match your world without copying the genre too literally. A dreamy indie act can lean poetic, a heavy band can lean intense, and a pop project can be bright without becoming generic.",
    ],
  },
  {
    id: "workflow",
    title: "How to use the generator",
    body: [
      "Start with your brand core: three to five words for sound, and three to five words for visuals. Feed those into seed phrase, themes, and inspirations.",
      "Generate volume first, then filter. Shortlist names with high memorability, strong pronunciation, and enough visual identity to work as a logo, cover, and playlist thumbnail.",
    ],
  },
  {
    id: "availability",
    title: "Check availability before you commit",
    body: [
      "The built-in check gives a risk note, but a final decision still needs real searches across Google, Spotify, Apple Music, Bandcamp, YouTube, social handles, domains, and trademark databases.",
      "Avoid names that are identical to a common product, app, phrase, or famous artist reference. The goal is not just cool; it is ownable.",
    ],
  },
  {
    id: "finalize",
    title: "Finalize the shortlist",
    body: [
      "Say each finalist out loud like you are introducing the band on stage. Put it on a mock poster. Ask a few listeners what they remember after ten minutes.",
      "Once the name survives those tests, lock the spelling, align your profiles, and build the visual system around the strongest image in the name.",
    ],
  },
];

export function BandNameGuide() {
  return (
    <section id="guide" className="px-4 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.75fr_1.25fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-serif text-3xl tracking-tight">Band naming guide</h2>
          <p className="mt-4 text-muted-foreground">
            Treat this page like a workflow: generate 50 to 200 ideas, shortlist 10, check availability, then test the final 3 with the people who need to say it out loud.
          </p>
          <nav className="mt-6 space-y-2">
            {sections.map((section) => (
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
        <div className="space-y-10">
          {sections.map((section) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <h3 className="font-serif text-3xl tracking-tight">{section.title}</h3>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
