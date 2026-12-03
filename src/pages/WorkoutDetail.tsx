import { useParams, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { SEOHead } from '../components/SEOHead';
import { StructuredData } from '../components/StructuredData';
import { StudioVideo } from '../components/StudioVideo';
import type { VideoId } from '../data/videos';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { trackPageView } from '../utils/gtmTracking';
import { ensureHealcodeLoaded } from '../utils/healcode';
import { BASE_URL } from '../data/business';
import { workoutDetailsFor } from '../data/localized';
import { useLocalizedPage } from '../i18n/useLocalizedPage';
import { NotFound } from './NotFound';
import '../styles/WorkoutDetail.css';
import { MediumTail } from '../components/MediumTail';
import { laneFromText } from '../lib/lanes';

const GUIDE_VIDEOS: Record<string, VideoId> = {
  'reformer-pilates': 'reformerGroup',
  'functional-training': 'strength',
};

const GUIDE_LANDERS: Record<string, { path: string; noteKey: 'reformerLanderNote' | 'trxLanderNote' }> = {
  'reformer-pilates': { path: '/reformer-pilates-amsterdam/', noteKey: 'reformerLanderNote' },
  trx: { path: '/trx-training-amsterdam/', noteKey: 'trxLanderNote' },
};

export const WorkoutDetail= () => {
  const { t } = useTranslation('workout');
  const { slug } = useParams<{ slug: string }>();
  const page = useLocalizedPage(`/workouts/${slug}/`);
  const { href } = page;
  const workout = workoutDetailsFor(page.locale).find(w => w.slug === slug);

  useEffect(() => {
    if (workout) {
      trackPageView(page.path, `${workout.hero.title} - PT7 Pilates`);
      void ensureHealcodeLoaded();
    }
  }, [workout, page.path]);

  if (!workout) {
    return <NotFound />;
  }

  const isAnchorLink = (to: string) => to.startsWith('#');
  // Guides whose classes are booked on a service lander: link there and point the Service schema at it.
  const lander = GUIDE_LANDERS[workout.slug];
  // Guides that canonicalise to a service lander are not a language pair of their own.
  const selfCanonical = workout.seo.canonical === page.canonical;
  const serviceOffers = workout.classOptions.cards.map((card) => {
    const combinedText = `${card.description} ${card.features.join(' ')}`;
    const priceMatch = combinedText.match(/€\s?(\d+(?:[.,]\d+)?)/);
    return {
      name: card.title,
      ...(priceMatch ? { price: priceMatch[1].replace(',', '.') } : {}),
      priceCurrency: 'EUR',
      url: `${BASE_URL}${href('/pricing/')}`,
    };
  });

  return (
    <>
      <SEOHead
        title={workout.seo.title}
        description={workout.seo.description}
        keywords={workout.seo.keywords}
        canonical={workout.seo.canonical}
        ogTitle={workout.seo.ogTitle}
        ogDescription={workout.seo.ogDescription}
        ogImage={workout.seo.ogImage}
        hreflangAlternates={selfCanonical ? page.hreflang : undefined}
        {...page.seoLocale}
      />
      <StructuredData
        type="Service"
        data={{
          service: {
            name: workout.hero.title,
            description: workout.intro.lead,
            serviceUrl: lander
              ? `${BASE_URL}${href(lander.path)}`
              : `${BASE_URL}${page.path}`,
            areaServed: 'Amsterdam',
            offers: serviceOffers,
          },
        }}
      />
      {workout.faq.length > 0 && (
        <StructuredData
          type="FAQPage"
          data={{
            faqs: workout.faq.map((item) => ({
              question: item.question,
              answer: item.answer,
            })),
          }}
        />
      )}
      <Breadcrumbs items={[{ name: workout.breadcrumbName, path: page.path }]} />

      {lander && (
        <div className="workout-canonical-note">
          <p>
            <Trans
              t={t}
              i18nKey={lander.noteKey}
              components={{ lander: <Link to={href(lander.path)} /> }}
            />
          </p>
        </div>
      )}

      {workout.announcementBanner && (
        <div className="ssl-announcement-banner">
          <span className="ssl-banner-label">{workout.announcementBanner.label}</span>
          <span className="ssl-banner-text">{workout.announcementBanner.text}</span>
          <a href={href(workout.announcementBanner.ctaHref)} className="ssl-banner-cta">{workout.announcementBanner.ctaLabel}</a>
        </div>
      )}

      <div className="workout-detail-page">
        {workout.hero.usePosterHero ? (
          <section className="ssl-hero">
            <img
              src={workout.hero.image}
              alt={t('heroAlt', { title: workout.hero.title })}
              className="ssl-hero-image"
              loading="eager"
              decoding="async"
            />
            <div className="ssl-hero-cta">
              {isAnchorLink(workout.hero.ctaTo) ? (
                <a href={workout.hero.ctaTo} className="cta-button primary">{workout.hero.ctaLabel}</a>
              ) : (
                <Link to={href(workout.hero.ctaTo)} className="cta-button primary">{workout.hero.ctaLabel}</Link>
              )}
            </div>
          </section>
        ) : (
          <section className="workout-hero">
            <img
              className="workout-hero-photo"
              src={workout.hero.image}
              alt={t('heroAlt', { title: workout.hero.title })}
              style={{ objectPosition: workout.hero.imagePosition ?? 'center' }}
            />
            <div className="workout-hero-sheet">
              <h1 className="kit-title">
                <span className={`lane-stripe lane-${laneFromText(workout.hero.title)}`} aria-hidden="true" />
                <MediumTail text={workout.hero.title} />
              </h1>
              <p className="workout-tagline">{workout.hero.tagline}</p>
              <Link to={href(workout.hero.ctaTo)} className="cta-button primary">{workout.hero.ctaLabel}</Link>
            </div>
          </section>
        )}

        <div className="workout-content">
            <section className="workout-intro">
            <h2><MediumTail text={workout.intro.title} /></h2>
            <p className="lead">{workout.intro.lead}</p>
          </section>

          {GUIDE_VIDEOS[workout.slug] && <StudioVideo id={GUIDE_VIDEOS[workout.slug]} />}

          {workout.equipmentGallery && (
            <section className="equipment-gallery-section">
              <h2><MediumTail text={workout.equipmentGallery.title} /></h2>
              <div className="equipment-gallery-grid">
                {workout.equipmentGallery.items.map((item, i) => (
                  <div key={i} className="equipment-gallery-item">
                    <img src={item.image} alt={item.imageAlt} width={item.width} height={item.height} loading="lazy" />
                    <div className="equipment-gallery-copy">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="benefits-section">
            <h2><MediumTail text={workout.benefits.title} /></h2>
            <div className="benefits-grid">
              {workout.benefits.cards.map((card, i) => (
                <div key={i} className="benefit-card">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="for-whom-section">
            <h2><MediumTail text={workout.forWhom.title} /></h2>
            <div className="for-whom-grid">
              {workout.forWhom.cards.map((card, i) => (
                <div key={i} className="for-whom-card">
                  <h3>{card.heading}</h3>
                  <p>{card.description}</p>
                </div>
              ))}
            </div>
          </section>

          {workout.equipmentShowcase && (
            <section className="equipment-section">
              <h2>{workout.equipmentShowcase.title}</h2>
              <p className="section-subtitle">{workout.equipmentShowcase.subtitle}</p>
              <div className="equipment-highlight">
                <div className="equipment-info">
                  <h3>{workout.equipmentShowcase.heading}</h3>
                  <p>{workout.equipmentShowcase.description}</p>
                  <ul>
                    {workout.equipmentShowcase.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <Link to={href(workout.equipmentShowcase.linkTo)} className="learn-more-link">{workout.equipmentShowcase.linkLabel}</Link>
                </div>
              </div>
            </section>
          )}

          <section id="buy" className="class-options-section">
            <h2><MediumTail text={workout.classOptions.title} /></h2>
            <div className="class-options-grid">
              {workout.classOptions.cards.map((card, i) => (
                <div key={i} className={`class-option-card${card.featured ? ' featured' : ''}`}>
                  {card.featured && card.featuredBadge && <span className="featured-badge">{card.featuredBadge}</span>}
                  <h3>{card.title}</h3>
                  <p className="class-size">{card.subtitle}</p>
                  <p>{card.description}</p>
                  <ul className="class-features">
                    {card.features.map((f, j) => (
                      <li key={j}>{f}</li>
                    ))}
                  </ul>
                  {card.healcodeHtml ? (
                    <div
                      className="buy-button healcode-pricing-option-text-link"
                      dangerouslySetInnerHTML={{ __html: card.healcodeHtml }}
                    />
                  ) : card.linkTo ? (
                    <Link to={href(card.linkTo)} className="class-option-btn">{card.linkLabel}</Link>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section className="trainers-section">
            <h2><MediumTail text={workout.trainers.title} /></h2>
            <div className="trainers-grid">
              {workout.trainers.cards.map((trainer) => (
                <Link key={trainer.slug} to={href(`/trainer/${trainer.slug}/`)} className="trainer-mini-card">
                  <span className="trainer-mini-media">
                    <img
                      src={trainer.image}
                      alt={trainer.imageAlt}
                      width="400"
                      height="500"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="trainer-mini-name">
                    <span className={`lane-stripe lane-stripe-sm lane-${laneFromText(trainer.cert || trainer.description)}`} aria-hidden="true" />
                    {trainer.name}
                  </span>
                  <span className="trainer-mini-meta">{trainer.cert || trainer.description}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="faq-section">
            <h2><MediumTail text={t('faqTitle')} /></h2>
            <div className="faq-list">
              {workout.faq.map((item, i) => (
                <div key={i} className="faq-item">
                  <h3>{item.question}</h3>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="final-cta">
            <h2><MediumTail text={workout.finalCta.title} /></h2>
            <p>{workout.finalCta.subtitle}</p>
            <div className="cta-buttons">
              {isAnchorLink(workout.finalCta.primaryTo) ? (
                <a href={workout.finalCta.primaryTo} className="cta-button primary">{workout.finalCta.primaryLabel}</a>
              ) : (
                <Link to={href(workout.finalCta.primaryTo)} className="cta-button primary">{workout.finalCta.primaryLabel}</Link>
              )}
              <Link to={href(workout.finalCta.secondaryTo)} className="cta-button secondary">{workout.finalCta.secondaryLabel}</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
