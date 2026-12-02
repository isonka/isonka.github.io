import { business, SCHEMA_IDS, BASE_URL, EQUIPMENT_RETURN_POLICY_URL } from '../data/business';

interface Review {
  author: string;
  reviewBody: string;
  ratingValue: number;
}

interface BlogPostingData {
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  /** Absolute URL of the author's trainer profile, when the author has one. */
  authorUrl?: string;
  /** Schema @id of the author, e.g. the founder's, so the posts join the Organization graph. */
  authorId?: string;
  keywords: string[];
  /** Absolute URL of the post page (locale-specific). */
  url: string;
  inLanguage: string;
  articleSection?: string;
}

interface CourseInstanceData {
  startDate: string;
  endDate?: string;
  price: string;
  priceCurrency: string;
  url?: string;
  availability?: string;
}

interface CourseData {
  name: string;
  description: string;
  alternateName?: string;
  url?: string;
  timeRequired?: string;
  educationalCredentialAwarded?: string;
  recognizedByName?: string;
  recognizedByUrl?: string;
  instances: CourseInstanceData[];
}

interface StructuredDataProps {
  type:
    | 'Organization'
    | 'WebSite'
    | 'LocalBusiness'
    | 'Service'
    | 'Product'
    | 'ItemList'
    | 'Person'
    | 'FAQPage'
    | 'BreadcrumbList'
    | 'BlogPosting'
    | 'Course'
    | 'VideoObject';
  data?: {
    reviews?: Review[];
    video?: {
      name: string;
      description: string;
      thumbnailUrl: string;
      contentUrl: string;
      uploadDate: string;
      duration: string;
    };
    person?: {
      name: string;
      jobTitle: string;
      image: string;
      description: string;
      worksFor: string;
      knowsAbout?: string[];
      hasCredential?: string[];
      sameAs?: string[];
    };
    faqs?: { question: string; answer: string }[];
    breadcrumbs?: { name: string; url: string }[];
    blogPosting?: BlogPostingData;
    course?: CourseData;
    service?: {
      name: string;
      description: string;
      serviceUrl: string;
      areaServed: string;
      offers: {
        name: string;
        price?: string;
        priceCurrency?: string;
        url?: string;
      }[];
    };
    product?: {
      name: string;
      description: string;
      image: string[];
      sku: string;
      brand: string;
      url: string;
      price?: string;
      priceCurrency?: string;
      valueAddedTaxIncluded?: boolean;
      offerDescription?: string;
      availability: string;
      itemCondition?: string;
      category?: string;
      additionalProperty?: { name: string; value: string }[];
    };
    itemList?: {
      name: string;
      itemListElement: {
        name: string;
        url: string;
        image?: string;
        description?: string;
        price?: string;
        priceCurrency?: string;
      }[];
    };
  };
}

/** Equipment is made to order. Returns are not possible after purchase. */
const equipmentReturnPolicy = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'NL',
  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  merchantReturnLink: EQUIPMENT_RETURN_POLICY_URL,
};

/** Google merchant listings require a numeric price, on the offer or inside PriceSpecification. */
function numericPrice(price: string | number | undefined): number | undefined {
  if (price === undefined || price === '') return undefined;
  const value = typeof price === 'number' ? price : Number(price);
  return Number.isFinite(value) ? value : undefined;
}

function equipmentPriceSpecification(price: number, priceCurrency: string) {
  return {
    '@type': 'UnitPriceSpecification',
    price,
    priceCurrency,
    valueAddedTaxIncluded: false as const,
  };
}

function equipmentOffer(url: string, price: number, priceCurrency: string) {
  return {
    '@type': 'Offer',
    url,
    priceCurrency,
    price,
    priceSpecification: equipmentPriceSpecification(price, priceCurrency),
    availability: 'https://schema.org/PreOrder',
    itemCondition: 'https://schema.org/NewCondition',
    hasMerchantReturnPolicy: equipmentReturnPolicy,
  };
}

const postalAddress = { '@type': 'PostalAddress', ...business.address };
const geoCoordinates = { '@type': 'GeoCoordinates', ...business.geo };
const openingHoursSpecification = business.openingHours.map((slot) => ({
  '@type': 'OpeningHoursSpecification',
  ...slot,
}));

export const StructuredData = ({ type, data }: StructuredDataProps) => {
  let schema: object | null = null;
  const baseUrl = BASE_URL;

  if (type === 'Organization') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': SCHEMA_IDS.organization,
      name: business.name,
      alternateName: business.alternateName,
      url: business.url,
      logo: business.logo,
      image: business.images[0],
      description: business.description,
      foundingDate: business.foundingDate,
      foundingLocation: { '@type': 'Place', name: business.foundingLocation },
      address: postalAddress,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: business.telephone,
        email: business.email,
        availableLanguage: business.availableLanguage,
      },
      founder: {
        '@type': 'Person',
        '@id': SCHEMA_IDS.founder,
        name: business.founder.name,
        givenName: business.founder.givenName,
        familyName: business.founder.familyName,
        jobTitle: business.founder.jobTitle,
        description: business.founder.description,
        image: business.founder.image,
        url: business.founder.url,
        knowsAbout: business.founder.knowsAbout,
      },
      sameAs: business.sameAs,
    };
  }

  if (type === 'VideoObject' && data?.video) {
    const v = data.video;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: v.name,
      description: v.description,
      thumbnailUrl: v.thumbnailUrl,
      contentUrl: v.contentUrl,
      uploadDate: v.uploadDate,
      duration: v.duration,
      publisher: { '@id': SCHEMA_IDS.organization },
    };
  }

  if (type === 'WebSite') {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': SCHEMA_IDS.website,
      name: business.name,
      alternateName: business.alternateName,
      url: `${baseUrl}/`,
      inLanguage: ['en', 'nl'],
      publisher: { '@id': SCHEMA_IDS.organization },
    };
  }

  if (type === 'LocalBusiness' && data?.reviews) {
    schema = {
      '@context': 'https://schema.org',
      '@type': ['LocalBusiness', 'FitnessCenter', 'ExerciseGym', 'HealthAndBeautyBusiness', 'SportsActivityLocation'],
      '@id': SCHEMA_IDS.localBusiness,
      name: business.name,
      alternateName: business.alternateName,
      url: business.url,
      image: business.images,
      description: business.description,
      telephone: business.telephone,
      email: business.email,
      priceRange: business.priceRange,
      parentOrganization: { '@id': SCHEMA_IDS.organization },
      founder: { '@id': SCHEMA_IDS.founder },
      address: postalAddress,
      geo: geoCoordinates,
      hasMap: business.hasMap,
      openingHoursSpecification,
      areaServed: {
        '@type': 'City',
        name: business.areaServed,
      },
      knowsAbout: business.knowsAbout,
      paymentAccepted: business.paymentAccepted,
      currenciesAccepted: business.currenciesAccepted,
      availableLanguage: business.availableLanguage,
      sameAs: business.sameAs,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: business.rating.value,
        reviewCount: business.rating.count,
        bestRating: business.rating.best,
        worstRating: business.rating.worst,
      },
      review: data.reviews.map((review) => ({
        '@type': 'Review',
        author: {
          '@type': 'Person',
          name: review.author,
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: review.ratingValue.toString(),
          bestRating: business.rating.best,
          worstRating: business.rating.worst,
        },
        reviewBody: review.reviewBody,
      })),
    };
  }

  if (type === 'Service' && data?.service) {
    const s = data.service;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${s.serviceUrl}#service`,
      name: s.name,
      description: s.description,
      serviceType: s.name,
      url: s.serviceUrl,
      areaServed: {
        '@type': 'City',
        name: s.areaServed,
      },
      provider: { '@id': SCHEMA_IDS.organization },
      offers: s.offers.map((offer) => ({
        '@type': 'Offer',
        name: offer.name,
        ...(offer.price ? { price: offer.price } : {}),
        ...(offer.priceCurrency ? { priceCurrency: offer.priceCurrency } : {}),
        ...(offer.url ? { url: offer.url } : {}),
      })),
    };
  }

  if (type === 'Product' && data?.product) {
    const p = data.product;
    const price = numericPrice(p.price);
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${p.url}#product`,
      name: p.name,
      description: p.description,
      image: p.image,
      sku: p.sku,
      category: p.category || 'Pilates Equipment',
      brand: {
        '@type': 'Brand',
        name: p.brand,
      },
      offers:
        price !== undefined && p.priceCurrency
          ? {
              ...equipmentOffer(p.url, price, p.priceCurrency),
              ...(p.availability ? { availability: p.availability } : {}),
              ...(p.itemCondition ? { itemCondition: p.itemCondition } : {}),
              ...(p.offerDescription ? { description: p.offerDescription } : {}),
              seller: { '@id': SCHEMA_IDS.organization },
            }
          : undefined,
      ...(p.additionalProperty && p.additionalProperty.length > 0
        ? {
            additionalProperty: p.additionalProperty.map((prop) => ({
              '@type': 'PropertyValue',
              name: prop.name,
              value: prop.value,
            })),
          }
        : {}),
    };
  }

  if (type === 'ItemList' && data?.itemList) {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: data.itemList.name,
      itemListElement: data.itemList.itemListElement.map((item, index) => {
        const price = numericPrice(item.price);
        return {
          '@type': 'ListItem',
          position: index + 1,
          item:
            price !== undefined && item.priceCurrency
              ? {
                  '@type': 'Product',
                  name: item.name,
                  url: item.url,
                  ...(item.image ? { image: item.image } : {}),
                  brand: { '@type': 'Brand', name: 'Sole Pilates' },
                  offers: equipmentOffer(item.url, price, item.priceCurrency),
                  ...(item.description ? { description: item.description } : {}),
                }
              : {
                  '@type': 'WebPage',
                  name: item.name,
                  url: item.url,
                  ...(item.image ? { image: item.image } : {}),
                },
        };
      }),
    };
  }

  if (type === 'Person' && data?.person) {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: data.person.name,
      jobTitle: data.person.jobTitle,
      image: `${baseUrl}${data.person.image}`,
      description: data.person.description,
      worksFor: { '@id': SCHEMA_IDS.organization },
      knowsAbout:
        data.person.knowsAbout && data.person.knowsAbout.length > 0
          ? data.person.knowsAbout
          : ['Pilates', 'Reformer Pilates', 'Fitness Training', 'Strength Training'],
      ...(data.person.sameAs && data.person.sameAs.length > 0 ? { sameAs: data.person.sameAs } : {}),
      ...(data.person.hasCredential && data.person.hasCredential.length > 0
        ? {
            hasCredential: data.person.hasCredential.map((credential) => ({
              '@type': 'EducationalOccupationalCredential',
              credentialCategory: 'Certification',
              name: credential,
            })),
          }
        : {}),
    };
  }

  if (type === 'FAQPage' && data?.faqs) {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };
  }

  if (type === 'BreadcrumbList' && data?.breadcrumbs) {
    schema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: data.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    };
  }

  if (type === 'BlogPosting' && data?.blogPosting) {
    const bp = data.blogPosting;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': bp.url,
      },
      headline: bp.headline,
      description: bp.description,
      image: bp.image.startsWith('http') ? bp.image : `${baseUrl}${bp.image}`,
      datePublished: bp.datePublished,
      dateModified: bp.dateModified,
      author: {
        '@type': 'Person',
        ...(bp.authorId ? { '@id': bp.authorId } : {}),
        name: bp.authorName,
        ...(bp.authorUrl ? { url: bp.authorUrl } : {}),
      },
      publisher: {
        '@type': 'Organization',
        name: business.name,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/assets/images/pt7logo.webp`,
        },
      },
      articleSection: bp.articleSection || 'Pilates',
      keywords: bp.keywords.join(', '),
      inLanguage: bp.inLanguage,
    };
  }

  if (type === 'Course' && data?.course) {
    const c = data.course;
    const courseUrl = c.url ?? `${baseUrl}/academy/`;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: c.name,
      ...(c.alternateName && { alternateName: c.alternateName }),
      description: c.description,
      url: courseUrl,
      ...(c.timeRequired && { timeRequired: c.timeRequired }),
      provider: { '@id': SCHEMA_IDS.organization },
      areaServed: {
        '@type': 'Country',
        name: 'Netherlands',
      },
      ...(c.educationalCredentialAwarded && {
        educationalCredentialAwarded: {
          '@type': 'EducationalOccupationalCredential',
          name: c.educationalCredentialAwarded,
          credentialCategory: 'certificate',
        },
      }),
      ...(c.recognizedByName && {
        recognizedBy: {
          '@type': 'Organization',
          name: c.recognizedByName,
          ...(c.recognizedByUrl && { url: c.recognizedByUrl }),
        },
      }),
      hasCourseInstance: c.instances.map((instance) => ({
        '@type': 'CourseInstance',
        courseMode: 'onsite',
        startDate: instance.startDate,
        ...(instance.endDate && { endDate: instance.endDate }),
        location: { '@id': SCHEMA_IDS.organization },
        offers: {
          '@type': 'Offer',
          price: instance.price,
          priceCurrency: instance.priceCurrency,
          availability: instance.availability ?? 'https://schema.org/InStock',
          url: instance.url ?? courseUrl,
        },
      })),
      inLanguage: 'en',
      isAccessibleForFree: false,
    };
  }

  if (!schema) return null;

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />;
};

