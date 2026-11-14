import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X, MessageSquare } from 'lucide-react';
import { CONTACT_SETTINGS } from '../config/site';
import { useLanguage } from '../context/LanguageContext';

export const Header: React.FC = () => {
  const { t, toggleLanguage, language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: t.home, path: '/', testId: 'nav-link-home' },
    { name: t.products, path: '/products', testId: 'nav-link-products' },
    { name: t.about, path: '/about', testId: 'nav-link-about' },
    { name: t.contact, path: '/contact', testId: 'nav-link-contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full transition-all">
      {/* Top Strip */}
      <div className="bg-[#033D21] text-white text-[12px] py-1.5 px-4 sm:px-6">
        <div className="max-w-site mx-auto flex items-center justify-between">
          <span className="text-white/85 truncate">
            {t.tradeEnquiriesWelcome}
          </span>
          <a
            href={CONTACT_SETTINGS.getGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E0A950] hover:text-[#F2C777] font-medium transition-colors flex items-center gap-1.5 shrink-0"
            data-testid="header-top-whatsapp"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.whatsappTradeDesk}</span>
            <span className="sm:hidden">{t.whatsapp}</span>
          </a>
        </div>
      </div>

      {/* Main Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-[#E5EBE7] shadow-sm">
        <div className="max-w-site mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center shrink-0 focus-visible:ring-2 focus-visible:ring-[#E0A950] rounded"
            data-testid="header-logo-link"
          >
            <img
              src="/assets/whitefield-logo.png"
              alt="Whitefield Trading Co. L.L.C."
              className="h-9 md:h-11 w-auto object-contain"
              width={220}
              height={44}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[14px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#033D21] border-b-2 border-[#033D21] pb-0.5'
                      : 'text-[#5C7065] hover:text-[#033D21]'
                  }`}
                  data-testid={link.testId}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Header Search Box (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center flex-1 max-w-xs md:max-w-sm lg:max-w-md mx-2">
            <form onSubmit={handleSearch} className="w-full relative" data-testid="header-search-form">
              <input
                type="text"
                placeholder={t.searchPlaceholderHeader}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-full focus:bg-white transition-all text-[#0B1D14] placeholder-[#718078]"
                data-testid="header-search-input"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#5C7065] hover:text-[#033D21] transition-colors"
                data-testid="header-search-submit"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Actions: Language Toggle & Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLanguage}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#D8E1DA] bg-white text-[#033D21] hover:border-[#033D21] hover:bg-[#E8F4EC] transition-all"
              data-testid="header-lang-toggle"
              aria-label="Switch Language"
            >
              {language === 'en' ? 'العربية' : 'English'}
            </button>

            {/* Mobile Hamburger Toggle (under 1024px) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-[#033D21] hover:bg-[#E8F4EC] rounded-lg transition-colors"
              data-testid="header-mobile-toggle"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Row (under 640px) */}
        <div className="sm:hidden px-4 pb-3 pt-1 border-t border-[#E5EBE7]/60">
          <form onSubmit={handleSearch} className="flex items-center gap-2" data-testid="mobile-search-form">
            <input
              type="text"
              placeholder={t.searchPlaceholderMobile}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-full focus:bg-white transition-all text-[#0B1D14] placeholder-[#718078]"
              data-testid="mobile-search-input"
            />
            <button
              type="submit"
              aria-label="Search"
              className="w-9 h-9 rounded-full bg-[#033D21] text-white flex items-center justify-center hover:bg-[#07532D] transition-colors shrink-0"
              data-testid="mobile-search-submit"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Dropdown Menu Drawer (screens < 1024px) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5EBE7] shadow-lg animate-in fade-in duration-200">
          <div className="max-w-site mx-auto px-4 py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg text-base font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'bg-[#E8F4EC] text-[#033D21]'
                    : 'text-[#5C7065] hover:bg-[#F9FBF9] hover:text-[#033D21]'
                }`}
                data-testid={`mobile-${link.testId}`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2 border-t border-[#E5EBE7] flex items-center justify-between">
              <span className="text-xs text-[#5C7065]">Language / اللغة:</span>
              <button
                onClick={() => {
                  toggleLanguage();
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-1.5 text-xs font-semibold rounded-full border border-[#D8E1DA] bg-[#E8F4EC] text-[#033D21]"
                data-testid="mobile-lang-toggle"
              >
                {language === 'en' ? 'العربية' : 'English'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
