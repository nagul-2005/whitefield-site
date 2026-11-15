import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Mail, MapPin } from 'lucide-react';
import { CONTACT_SETTINGS, DISPLAY_CATEGORIES } from '../config/site';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();
  const firstSixCategories = DISPLAY_CATEGORIES.slice(0, 6);

  return (
    <footer className="mt-20 bg-[#033D21] text-white">
      {/* Main 4-Column Section */}
      <div className="max-w-site mx-auto px-4 sm:px-6 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Col 1: Gold Logo & Intro */}
          <div className="flex flex-col gap-4">
            <Link to="/" data-testid="footer-logo-link" className="inline-block focus-visible:ring-2 focus-visible:ring-[#E0A950] rounded">
              <img
                src="/assets/whitefield-logo-gold.png"
                alt="Whitefield Trading"
                className="h-10 w-auto object-contain"
                width={200}
                height={40}
              />
            </Link>
            <p className="text-white/80 text-sm leading-relaxed max-w-sm">
              {t.taglineFooter}
            </p>
          </div>

          {/* Col 2: Explore */}
          <div>
            <h3 className="text-xs uppercase font-bold tracking-[0.2em] text-[#F2C777] mb-4">
              {t.explore}
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-white/85">
              <li>
                <Link
                  to="/products"
                  className="hover:text-[#F2C777] transition-colors"
                  data-testid="footer-link-products"
                >
                  {t.products}
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#F2C777] transition-colors"
                  data-testid="footer-link-about"
                >
                  {t.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#F2C777] transition-colors"
                  data-testid="footer-link-contact"
                >
                  {t.contact}
                </Link>
              </li>
              <li>
                <Link
                  to="/review"
                  className="hover:text-[#F2C777] transition-colors"
                  data-testid="footer-link-review"
                >
                  AI Review
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F2C777] transition-colors"
                  data-testid="footer-link-sitemap"
                >
                  Sitemap
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories (first 6 in two columns) */}
          <div>
            <h3 className="text-xs uppercase font-bold tracking-[0.2em] text-[#F2C777] mb-4">
              {t.categories}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-white/85">
              {firstSixCategories.map((cat) => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="hover:text-[#F2C777] transition-colors truncate"
                  data-testid={`footer-category-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 4: Trade Enquiries */}
          <div className="flex flex-col gap-3.5">
            <h3 className="text-xs uppercase font-bold tracking-[0.2em] text-[#F2C777] mb-1">
              {t.tradeEnquiries}
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-white/85">
              <MapPin className="w-4 h-4 text-[#F2C777] shrink-0 mt-0.5" />
              <span>{CONTACT_SETTINGS.location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white/85">
              <Mail className="w-4 h-4 text-[#F2C777] shrink-0" />
              <a
                href={`mailto:${CONTACT_SETTINGS.email}`}
                className="hover:text-[#F2C777] transition-colors underline underline-offset-2"
                data-testid="footer-email-link"
              >
                {CONTACT_SETTINGS.email}
              </a>
            </div>
            <div className="pt-2">
              <a
                href={CONTACT_SETTINGS.getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#169C51] hover:bg-[#128343] text-white font-semibold text-sm transition-all shadow"
                data-testid="footer-whatsapp-btn"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>WhatsApp us</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Social Bar */}
      <div className="border-t border-white/10 text-xs text-white/70 py-6 px-4 sm:px-6">
        <div className="max-w-site mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {currentYear} {CONTACT_SETTINGS.companyName}</p>
          <div className="flex items-center gap-6">
            <a
              href={CONTACT_SETTINGS.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F2C777] transition-colors"
              data-testid="footer-social-instagram"
            >
              Instagram
            </a>
            <a
              href={CONTACT_SETTINGS.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F2C777] transition-colors"
              data-testid="footer-social-linkedin"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
