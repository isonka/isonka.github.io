export interface BlogPost {
  id: string;
  /** The post's id, the same in both languages. */
  slug: string;
  /** Its address in this language: a Dutch post's own slug, or `slug` (the page is then /blog/<slug>/nl/). */
  pageSlug: string;
  title: string;
  /** Search-result title (≤60 chars). Defaults to `${title} | PT7`. */
  seoTitle?: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  dateModified?: string;
  image: string;
  imagePosition?: 'center' | 'top';
  tags: string[];
  metaDescription: string;
  keywords: string[];
  faqs?: { question: string; answer: string }[];
}
