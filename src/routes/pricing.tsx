import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { Pricing } from '@/blocks/pricing';
import { DatabaseFeatureDisabled } from '@/components/database-feature-disabled';
import { envConfigs } from '@/config';
import { enableDatabaseFeatures } from '@/config/features';
import { seoMeta } from '@/lib/seo';
import { m } from '@/paraglide/messages.js';
import { getLocale, locales, localizeUrl } from '@/paraglide/runtime.js';

export const Route = createFileRoute('/pricing')({
  loader: () => {
    const locale = getLocale();
    return {
      title: m['landing.pricing.title']({}, { locale }),
      description: m['landing.pricing.description']({}, { locale }),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const locale = getLocale();
    const urlFor = (loc: string) =>
      localizeUrl(`${envConfigs.app_url}/pricing`, { locale: loc as any }).href;
    const canonical = urlFor(locale);
    return {
      meta: seoMeta({
        title: `${loaderData.title} | ${envConfigs.app_name}`,
        description: loaderData.description,
        url: canonical,
      }),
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
  component: PricingPage,
});

function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">
        {enableDatabaseFeatures ? (
          <Pricing />
        ) : (
          <DatabaseFeatureDisabled
            title="Pricing is temporarily hidden"
            description="Payments and plans depend on the database-backed SaaS modules. They can be restored by enabling VITE_ENABLE_DATABASE_FEATURES after database initialization."
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
