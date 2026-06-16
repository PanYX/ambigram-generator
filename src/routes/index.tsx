import { createFileRoute } from '@tanstack/react-router';
import { Header } from "@/blocks/header";
import { Blog } from "@/blocks/blog";
import { Footer } from "@/blocks/footer";
import { SupportWidget } from "@/blocks/support-widget";
import { BandNameGuide } from "@/blocks/band-name-guide";
import { BandNameTool } from "@/blocks/band-name-tool";
import { envConfigs } from "@/config";
import { enableDatabaseFeatures } from "@/config/features";
import { getBlogPostsFn } from "@/content/posts/server";
import { seoMeta } from "@/lib/seo";
import { m } from "@/paraglide/messages.js";
import { getLocale, locales, localizeUrl } from "@/paraglide/runtime.js";

/**
 * Default landing page — demo content. Rewrite this file (and the blocks in
 * src/blocks/) for your project. The primitives in src/components/ stay.
 * See /quick-start or /clone-website to automate the rewrite.
 */
function HomePage() {
  const { posts } = Route.useLoaderData();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main>
        <BandNameTool />
        <BandNameGuide />
        <Blog posts={posts} />
      </main>
      <Footer />
      {enableDatabaseFeatures ? <SupportWidget /> : null}
    </div>
  );
}

export const Route = createFileRoute('/')({
  loader: async () => {
    const locale = getLocale();
    const posts = await getBlogPostsFn({ data: { locale, limit: 3 } });
    return { locale, posts };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    const urlFor = (loc: string) =>
      localizeUrl(`${envConfigs.app_url}/`, { locale: loc as any }).href;
    const title = m['landing.hero.headline']({}, { locale: locale as any });
    const description = m['landing.hero.subheadline']({}, { locale: locale as any });
    const canonical = urlFor(locale);
    return {
      meta: seoMeta({ title, description, url: canonical }),
      links: [
        { rel: 'canonical', href: canonical },
        ...locales.map((loc) => ({
          rel: 'alternate',
          hrefLang: loc,
          href: urlFor(loc),
        })),
        { rel: 'alternate', hrefLang: 'x-default', href: urlFor('en') },
      ],
    };
  },
  component: HomePage,
});
