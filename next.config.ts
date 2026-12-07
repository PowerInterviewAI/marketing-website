import type { NextConfig } from 'next';

import {
  LEGACY_ANCHOR_REDIRECTS,
  LEGACY_ASSET_REDIRECTS,
  LEGACY_DOC_REDIRECTS,
} from './src/config/routes';
import { LOCALES, localizePath } from './src/i18n/config';

const nextConfig: NextConfig = {
  // `next dev` otherwise writes an AGENTS.md whenever an AI agent starts it. CLAUDE.md already
  // carries this repo's instructions, so the generated file is only untracked noise.
  agentRules: false,
  // Sourced from src/config/routes.ts so the redirect table, the sitemap and
  // the nav can't drift apart - they each used to carry their own copy, and
  // had. See that file for why those four routes became anchors, and why
  // /docs/usage moved to /docs/live-interview.
  //
  // Deliberately NOT a `/` -> `/#home` entry: a server-issued redirect is a
  // fresh navigation, not a same-document hash change, so the browser
  // re-requests the target's *path* - which is still `/` - and the rule
  // matches itself again. Infinite redirect loop. Fragment-only redirects to
  // the same path can't work this way; Home's `/#home` link (see NAV_LINKS)
  // has to be enough on its own.
  async redirects() {
    // Each legacy URL also existed, or could be guessed, under /ru, so every
    // locale gets its own copy that stays inside that locale.
    const pages = [...LEGACY_ANCHOR_REDIRECTS, ...LEGACY_DOC_REDIRECTS].flatMap(
      ({ source, destination }) =>
        LOCALES.map((locale) => ({
          source: localizePath(locale, source),
          destination: localizePath(locale, destination),
          permanent: true,
        }))
    );
    // Files have one URL each, so they are not repeated per locale.
    const assets = LEGACY_ASSET_REDIRECTS.map((redirect) => ({ ...redirect, permanent: true }));
    return [...pages, ...assets];
  },
  // The account area takes payments and changes passwords, and nothing embeds this site, so no
  // page may be framed: a page in someone else's invisible iframe is how a click gets stolen
  // (clickjacking). `frame-ancestors` is the modern control, `X-Frame-Options` the one older
  // browsers read. This is deliberately not a full CSP: one strict enough to matter would have
  // to account for the analytics script and the inline anti-FOUC theme script, and a wrong one
  // breaks the page rather than failing safe.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
