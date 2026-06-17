/// <reference types="vite/client" />
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createServerFn } from '@tanstack/react-start';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';

import { GoogleAnalytics } from '@/components/analytics/google-analytics';
import { Plausible } from '@/components/analytics/plausible';
import { GoogleOneTap } from '@/components/google-one-tap';
import { Toaster } from '@/components/ui/sonner';
import { envConfigs } from '@/config';
import { enableDatabaseFeatures } from '@/config/features';
import { getQueryClient } from '@/lib/query-client';
import { seoMeta } from '@/lib/seo';
import { getLocale } from '@/paraglide/runtime.js';

import '@fontsource-variable/inter';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/700.css';
import '@fontsource/libre-baskerville/400-italic.css';
import '@/styles/globals.css';

function isEnabledFlag(value: string | undefined) {
  const normalized = value?.toLowerCase();
  return normalized === '1' || normalized === 'true';
}

function getPlausibleDomain() {
  const configuredDomain = envConfigs.plausible_domain?.trim();
  if (configuredDomain) return configuredDomain;

  try {
    return new URL(envConfigs.app_url).hostname;
  } catch {
    return '';
  }
}

function getDefaultAnalyticsConfigs() {
  if (isEnabledFlag(envConfigs.analytics_disabled)) {
    return { gaId: '', plausibleDomain: '', plausibleSrc: '' };
  }

  return {
    gaId: '',
    plausibleDomain: getPlausibleDomain(),
    plausibleSrc: envConfigs.plausible_src?.trim() || 'https://ev.adlude.com/js/script.js',
  };
}

// 统计配置存放在数据库配置里，并由 service 做 1 小时缓存。
// 这里通过 server function 读取，避免 drizzle/db 代码进入客户端 bundle。
const getAnalyticsConfigs = createServerFn().handler(async () => {
  const defaults = getDefaultAnalyticsConfigs();

  if (!enableDatabaseFeatures) {
    return defaults;
  }

  const { getAllConfigs } = await import('@/modules/config/service');
  const configs = await getAllConfigs();
  return {
    gaId: configs.google_analytics_id?.trim() || '',
    plausibleDomain: configs.plausible_domain?.trim() || defaults.plausibleDomain,
    plausibleSrc: configs.plausible_src?.trim() || defaults.plausibleSrc,
  };
});

export const Route = createRootRoute({
  loader: () => getAnalyticsConfigs(),
  head: () => {
    const appUrl = envConfigs.app_url || '';
    const locale = getLocale();
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'google-site-verification',
          content: 'R-3WwXyxj68jlqZhV3ssFTtCGBD_dFkXG-TBLWR8OW8',
        },
        ...seoMeta({
          title: envConfigs.app_name,
          description: envConfigs.app_description,
          url: `${appUrl}/`,
          keywords: 'ambigram generator, rotational ambigram, mirror ambigram, ambigram tattoo, ambigram logo, reversible word art',
          locale,
        }),
      ],
      links: [
        { rel: 'icon', href: '/favicon.png', type: 'image/png' },
        { rel: 'apple-touch-icon', href: '/logo.png' },
      ],
    };
  },
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootComponent() {
  const analytics = Route.useLoaderData();

  return (
    <QueryClientProvider client={getQueryClient()}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <Outlet />
        <Toaster position="top-center" richColors />
        {enableDatabaseFeatures ? <GoogleOneTap /> : null}
        {analytics?.gaId ? (
          <GoogleAnalytics measurementId={analytics.gaId} />
        ) : null}
        {analytics?.plausibleDomain ? (
          <Plausible
            domain={analytics.plausibleDomain}
            src={analytics.plausibleSrc || undefined}
          />
        ) : null}
      </ThemeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-muted-foreground">Page not found</p>
      <a href="/" className="text-sm underline underline-offset-4">
        Back to home
      </a>
    </div>
  );
}
