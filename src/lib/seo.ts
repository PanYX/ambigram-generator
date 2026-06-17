import { envConfigs } from '@/config';

type SeoMetaOptions = {
  title: string;
  description: string;
  url: string;
  image?: string;
  keywords?: string;
  locale?: string;
  type?: 'website' | 'article';
};

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const base = envConfigs.app_url.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function seoMeta({
  title,
  description,
  url,
  image = '/logo.png',
  keywords,
  locale,
  type = 'website',
}: SeoMetaOptions): Array<Record<string, string>> {
  const imageUrl = absoluteUrl(image);

  const meta = [
    { title },
    { name: 'description', content: description },
    { name: 'robots', content: 'index, follow' },
    keywords ? { name: 'keywords', content: keywords } : null,
    { property: 'og:type', content: type },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:site_name', content: envConfigs.app_name },
    { property: 'og:image', content: imageUrl },
    locale ? { property: 'og:locale', content: locale } : null,
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: imageUrl },
  ];

  return meta.filter(Boolean) as Array<Record<string, string>>;
}
