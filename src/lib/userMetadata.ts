import type { Metadata } from 'next';

import type { Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { type LocaleParams, getLocale } from '@/i18n/server';
import { buildMetadata } from '@/lib/metadata';

type TitleKey = keyof Omit<ReturnType<typeof getMessages>['user']['meta'], 'description'>;

/**
 * Metadata for a sign-in or user-area page: translated title, and `noindex` always. These
 * pages render one empty shell to every crawler, so none of them belongs in a search result.
 */
export function userPageMetadata(titleKey: TitleKey, path: string) {
  return async (props: LocaleParams): Promise<Metadata> => {
    const locale: Locale = await getLocale(props);
    const t = getMessages(locale).user.meta;
    return buildMetadata({
      title: t[titleKey],
      description: t.description,
      path,
      locale,
      noindex: true,
    });
  };
}
