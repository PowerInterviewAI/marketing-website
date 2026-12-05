import type { MetadataRoute } from 'next';

import { AUTH_ROUTES, ROUTES } from '@/config/routes';
import { SITE_URL } from '@/config/site';
import { LOCALES, localizePath } from '@/i18n/config';

/**
 * The user area and the sign-in pages, in every locale. They are `noindex` as well; this
 * also saves crawlers fetching a shell that only redirects or renders an empty form.
 */
const PRIVATE_PATHS = LOCALES.flatMap((locale) =>
  [ROUTES.user, ...AUTH_ROUTES].map((path) => localizePath(locale, path))
);

/**
 * Search and AI crawlers named explicitly, each allowed everywhere.
 *
 * `*` already allows them, so this changes nothing for a crawler that honours
 * the wildcard. It is here so the intent is on record: the site wants to be
 * quoted by AI assistants and answer engines (that is what public/llms.txt
 * and /llms-full.txt are for). A future `Disallow` aimed at scrapers must
 * not quietly shut these out as well. Some operators also treat a bot that is
 * only covered by `*` more conservatively than one that is named.
 */
const AI_AND_SEARCH_CRAWLERS = [
  // Search
  'Googlebot',
  'Bingbot',
  'DuckDuckBot',
  'YandexBot',
  'Baiduspider',
  'Applebot',
  // AI search and assistants
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'meta-externalagent',
  'MistralAI-User',
  'DuckAssistBot',
  'cohere-ai',
  'CCBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_AND_SEARCH_CRAWLERS, allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
