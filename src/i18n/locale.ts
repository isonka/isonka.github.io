// Dutch blog posts with their own slug, written by the build from the database (scripts/site-content.js)
import blogPaths from '../data/generated/blog-paths.json' with { type: 'json' };

export const LOCALES = ['en', 'nl'] as const;
export type Locale = (typeof LOCALES)[number];

/** Post slug -> its Dutch slug, and back. A post without one is served at /blog/<slug>/nl/. */
const DUTCH_BLOG_SLUG = new Map(blogPaths.map((p) => [p.slug, p.nl]));
const BLOG_SLUG_OF_DUTCH = new Map(blogPaths.map((p) => [p.nl, p.slug]));

const BLOG_POST = /^\/blog\/([^/]+)\/?$/;

/** The post slug behind a blog address in either language (`/blog/pilates-voor-mannen/` -> `pilates-for-men`). */
export function blogSlugFromParam(slug: string): string {
  return BLOG_SLUG_OF_DUTCH.get(slug) ?? slug;
}

function isDutchBlogPath(pathname: string): boolean {
  const slug = BLOG_POST.exec(pathname)?.[1];
  return slug !== undefined && BLOG_SLUG_OF_DUTCH.has(slug);
}

export function localeFromPath(pathname: string): Locale {
  return /(^|\/)nl(\/|$)/.test(pathname) || isDutchBlogPath(pathname) ? 'nl' : 'en';
}

export function isHomePath(pathname: string): boolean {
  return pathname === '/' || pathname === '/nl' || pathname === '/nl/';
}

export function homePath(locale: Locale): string {
  return locale === 'nl' ? '/nl/' : '/';
}

/** Paths without a Dutch mirror (redirect-only routes). Every other page is served at `${path}nl/` too. */
const UNMIRRORED_PATHS = ['/pregnancy-pilates-amsterdam'];

/** Pages published in English only: both locales link to the English page. */
const ENGLISH_ONLY_PATHS = ['/academy/terms'];

/** The English page's path without its trailing slash: `/pricing/nl/` -> `/pricing`, `/blog/pilates-voor-mannen/` -> `/blog/pilates-for-men`. */
function basePathOf(pathname: string): string {
  const base = pathname.replace(/\/nl\/?$/, '').replace(/\/$/, '') || '/';
  const slug = BLOG_POST.exec(base)?.[1];
  return slug !== undefined && BLOG_SLUG_OF_DUTCH.has(slug) ? `/blog/${BLOG_SLUG_OF_DUTCH.get(slug)}` : base;
}

/** The Dutch page of an English base path: `/blog/<dutch slug>/` for a post that has one, else `${base}/nl/`. */
function dutchPathOf(base: string): string {
  const slug = BLOG_POST.exec(base)?.[1];
  const dutch = slug !== undefined ? DUTCH_BLOG_SLUG.get(slug) : undefined;
  return dutch ? `/blog/${dutch}/` : `${base}/nl/`;
}

export function localizedPath(pathname: string, locale: Locale): string {
  const base = basePathOf(pathname);

  if (base === '/' || UNMIRRORED_PATHS.includes(base)) {
    return homePath(locale);
  }
  if (ENGLISH_ONLY_PATHS.includes(base)) return `${base}/`;

  return locale === 'nl' ? dutchPathOf(base) : `${base}/`;
}

/** Link target for `path` in `locale`: the `/nl/` mirror when one exists, else the path unchanged. */
export function localeHref(path: string, locale: Locale): string {
  const [pathname, hash] = path.split('#');
  const base = basePathOf(pathname);
  let href = pathname;
  if (base === '/') href = homePath(locale);
  else if (locale === 'nl' && !UNMIRRORED_PATHS.includes(base) && !ENGLISH_ONLY_PATHS.includes(base)) href = dutchPathOf(base);
  return hash ? `${href}#${hash}` : href;
}

/** Date format for visible dates in `locale`. */
export function dateLocale(locale: Locale): string {
  return locale === 'nl' ? 'nl-NL' : 'en-US';
}

export type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>;
};
