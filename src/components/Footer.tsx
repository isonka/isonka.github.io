import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { openCookieSettings } from '../utils/consentTracking';
import { homePath, isHomePath, localeHref } from '../i18n/locale';
import { useLocale } from '../i18n/useLocale';
import { LangSwitch } from './LangSwitch';
import { socialProfiles } from '../data/business';
import '../styles/Footer.css';

export const Footer= () => {
  const { t } = useTranslation('common');
  const locale = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const home = homePath(locale);
  const academyHref = locale === 'nl' ? '/academy/nl/' : '/academy/';
  const pricingHref = locale === 'nl' ? '/pricing/nl/' : '/pricing/';
  const introHref = locale === 'nl' ? '/intro/nl/' : '/intro/';
  const scheduleHref = locale === 'nl' ? '/schedule/nl/' : '/schedule/';

  const handleCookieSettings = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    openCookieSettings();
  };

  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (!isHomePath(location.pathname)) {
      navigate(home);
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-brand brand-mark">
          PT<span className="brand-mark-accent">7</span>
        </p>
        <p className="footer-tag">{t('footer.tag')}</p>

        <nav className="footer-nav" aria-label={t('footer.navAria')}>
          <ul className="footer-links">
            <li><Link to={scheduleHref}>{t('footer.book')}</Link></li>
            <li><Link to={pricingHref}>{t('footer.pricing')}</Link></li>
            <li><Link to={introHref}>{t('footer.intro')}</Link></li>
            <li><Link to={localeHref('/reformer-pilates-amsterdam/', locale)}>{t('footer.reformerPilates')}</Link></li>
            <li><Link to={localeHref('/trx-training-amsterdam/', locale)}>{t('footer.trx')}</Link></li>
            <li><Link to={localeHref('/private-pilates-amsterdam/', locale)}>{t('footer.privatePilates')}</Link></li>
            <li><Link to={localeHref('/strength-training-amsterdam/', locale)}>{t('footer.strength')}</Link></li>
            <li><Link to={localeHref('/prenatal-pilates-amsterdam/', locale)}>{t('footer.prenatal')}</Link></li>
            <li><Link to={academyHref}>{t('footer.academy')}</Link></li>
            <li><Link to={localeHref('/corporate/', locale)}>{t('footer.forBusiness')}</Link></li>
            <li><Link to={localeHref('/healthcare-providers/', locale)}>{t('footer.forHealthcare')}</Link></li>
            <li><Link to={localeHref('/blog/', locale)}>{t('footer.blog')}</Link></li>
            <li><a href="#contact" onClick={handleContactClick}>{t('footer.contact')}</a></li>
            <li><Link to={localeHref('/privacy/', locale)}>{t('footer.privacy')}</Link></li>
            <li><Link to={localeHref('/equipment-return-policy/', locale)}>{t('footer.equipmentReturns')}</Link></li>
            <li><a href="#" onClick={handleCookieSettings}>{t('footer.cookies')}</a></li>
          </ul>
        </nav>

        <ul className="footer-social" aria-label={t('footer.socialAria')}>
          {socialProfiles.map((profile) => (
            <li key={profile.name}>
              <a href={profile.url} target="_blank" rel="noopener noreferrer">
                {profile.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="footer-meta">
          <LangSwitch />
          <p className="footer-copyright">
            {t('footer.copyright', { year: String(new Date().getFullYear()) })}
          </p>
          <p className="footer-credit">
            {t('footer.websiteBy')}{' '}
            <a href="https://karams.nl" target="_blank" rel="noopener noreferrer">
              Kara
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
