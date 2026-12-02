import type { DeepStringify } from '../../locale';
import type { EnBlog } from '../en/blog';

export const nlBlog: DeepStringify<EnBlog> = {
  seo: {
    title: 'Pilates- & fitnessblog | PT7 Pilates Amsterdam',
    description:
      'Lees artikelen over pilates, fit blijven tijdens de zwangerschap en welzijn van PT7 Amsterdam. Tips, gidsen en inzichten van onze gecertificeerde trainers aan het Museumplein.',
    keywords:
      'pilates blog, prenatale pilates, fitnesstips amsterdam, pilates oefeningen, reformer pilates gids, zwangerschapsfitness, welzijn blog amsterdam',
    ogTitle: 'Pilates- & fitnessblog | PT7 Pilates Amsterdam',
    ogDescription: 'Artikelen over pilates, prenatale fitness en welzijn van de gecertificeerde trainers van PT7 Amsterdam.',
    listName: 'Blog van PT7 Pilates',
  },
  kicker: 'Blog',
  title: 'Pilates- & fitnessblog',
  lead: 'Tips, gidsen en verhalen uit de studio van onze trainers aan het Museumplein.',
  readMore: 'Lees meer',
  cta: {
    title: 'Klaar om te beginnen met trainen?',
    text: 'Train mee bij PT7 Amsterdam: pilates onder deskundige begeleiding in onze studio aan het Museumplein.',
    book: 'Boek je les',
  },
  post: {
    breadcrumb: 'Blog',
    byAuthor: 'Door {{author}}',
    byAuthorLink: 'Door <profile>{{author}}</profile>',
    recent: 'Recente artikelen',
    aboutTitle: 'Over PT7',
    aboutText:
      'PT7 ligt aan het Museumplein in Amsterdam en biedt hoogwaardige pilates, TRX en functionele fitness met ervaren instructeurs in een kleinschalige omgeving.',
    packages: 'Bekijk onze pakketten',
    ctaTitle: 'Ervaar het zelf',
    ctaText: 'Zin om pilates te proberen bij PT7 Amsterdam? Boek een les in onze studio aan het Museumplein.',
  },
};
