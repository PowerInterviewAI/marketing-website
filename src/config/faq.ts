import { SUPPORT_EMAIL } from '@/config/site';
import type { Locale } from '@/i18n/config';
import { format } from '@/i18n/format';
import { getMessages } from '@/i18n/messages';
import type { FaqCategory, FaqEntry } from '@/i18n/messages/en/faq';

/** Display order of the category groups. Labels are translated in `faq.categories`. */
export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  'gettingStarted',
  'product',
  'privacy',
  'billing',
];

export type FaqItem = FaqEntry;

/**
 * The site's FAQ for a locale.
 *
 * The text lives in src/i18n/messages/<locale>/faq.ts. Read by both FAQSection
 * and the FAQPage JSON-LD block (buildFaqPageJsonLd in src/lib/jsonLd.ts),
 * which used to hold separate hand-maintained copies of the same answers and
 * had drifted apart in wording - meaning the rich result Google indexed did
 * not match the page.
 *
 * Answers are plain strings, not JSX, because the JSON-LD consumer needs text.
 * An answer may name the support address as `{email}`; it is filled here from
 * SUPPORT_EMAIL, so every consumer (the section, the JSON-LD, llms-full.txt)
 * reads the finished text and none restates the address.
 */
export const getFaqItems = (locale: Locale): FaqItem[] =>
  getMessages(locale).faq.items.map((item) => ({
    ...item,
    answer: format(item.answer, { email: SUPPORT_EMAIL }),
  }));
