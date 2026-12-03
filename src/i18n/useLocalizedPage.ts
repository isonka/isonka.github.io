import { useMemo } from 'react';
import { BASE_URL } from '../data/business';
import { localeHref, localizedPath } from './locale';
import { useLocale } from './useLocale';

/**
 * URL, hreflang and link helpers for a page served at `basePath` (EN) and `${basePath}nl/` (NL), or for a blog post
 * with a Dutch slug at `/blog/<dutch slug>/` (either address may be passed).
 */
export function useLocalizedPage(basePath: string) {
  const locale = useLocale();
  const isNl = locale === 'nl';

  return useMemo(() => {
    const enPath = localizedPath(basePath, 'en');
    const nlPath = localizedPath(basePath, 'nl');
    const enUrl = `${BASE_URL}${enPath}`;
    const nlUrl = `${BASE_URL}${nlPath}`;
    return {
      locale,
      isNl,
      path: isNl ? nlPath : enPath,
      canonical: isNl ? nlUrl : enUrl,
      hreflang: [
        { hreflang: 'en', href: enUrl },
        { hreflang: 'nl', href: nlUrl },
        { hreflang: 'x-default', href: enUrl },
      ],
      seoLocale: {
        htmlLang: locale,
        ogLocale: isNl ? 'nl_NL' : 'en_US',
        ogLocaleAlternates: isNl ? ['en_US'] : ['nl_NL'],
      },
      href: (path: string) => localeHref(path, locale),
    };
  }, [basePath, isNl, locale]);
}
