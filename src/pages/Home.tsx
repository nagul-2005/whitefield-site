import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, ShieldCheck, Clock, CircleDollarSign } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { DISPLAY_CATEGORIES, CATEGORY_IMAGE_MAP } from '../config/site';
import { useLanguage } from '../context/LanguageContext';

export const Home: React.FC = () => {
  const { t } = useLanguage();
  const { products, totalCount, brandCount, isLoading } = useProducts();

  useEffect(() => {
    document.title = 'Whitefield Trading | Electronics Supply & Trade Enquiries';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Explore a considered range of consumer electronics and accessories from Whitefield Trading Co. L.L.C., Dubai. Trade pricing & availability on request.'
      );
    }
  }, []);

  const homeBrands = [
    'Anker', 'Apple', 'Atari', 'Benro', 'Bissell', 'Black&Decker', 'Braun',
    'Canon', 'D-Link', 'DJI', 'ESR', 'Eufy', 'Fujifilm', 'HP',
    'JBL', 'Nikon', 'Sony', 'Xbox'
  ];
  const featuredList = products.slice(0, 8);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      if (p.displayCategory) {
        counts[p.displayCategory] = (counts[p.displayCategory] || 0) + 1;
      }
    }
    return counts;
  }, [products]);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      {/* 1. Hero Section */}
      <section
        className="relative overflow-hidden min-h-[590px] flex items-center bg-[#033D21]"
        style={{
          background: `linear-gradient(110deg, rgba(3,61,33,0.96) 0%, rgba(2,36,19,0.91) 55%, rgba(2,36,19,0.44) 100%)`,
        }}
      >
        {/* Background photo with 25% opacity */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/laptop.webp"
            alt="Electronics supply hero background"
            className="w-full h-full object-cover opacity-25"
            width={1440}
            height={800}
          />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-site mx-auto px-4 sm:px-6 py-16 md:py-24 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left 7/12: Text Column */}
            <div className="lg:col-span-7 flex flex-col gap-6 text-white animate-hero-fade-rise">
              <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#F2C777]">
                Dubai · Distribution · Trade supply
              </span>

              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[60px] leading-[1.08] tracking-tight text-white">
                Trusted technology supply, built around your business.
              </h1>

              <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-2xl">
                Explore a considered range of electronics and accessories. Share what you need and our Dubai-based team can help with availability and trade pricing.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <Link
                  to="/products"
                  className="px-7 py-3.5 rounded-full bg-[#E0A950] hover:bg-[#F2C777] text-[#022413] font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md"
                  data-testid="hero-browse-btn"
                >
                  <span>{t.browseCatalogue}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/contact"
                  className="px-7 py-3.5 rounded-full border border-white/60 hover:border-white hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-center transition-all"
                  data-testid="hero-quote-btn"
                >
                  {t.requestQuote}
                </Link>
              </div>

              {/* Three small stats with gold dots */}
              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs sm:text-sm text-white/80">
                {isLoading ? (
                  <span>Loading catalogue...</span>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#E0A950]"></span>
                      <span className="font-medium">{totalCount} catalog items</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#E0A950]"></span>
                      <span className="font-medium">{DISPLAY_CATEGORIES.length} merged categories</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#E0A950]"></span>
                      <span className="font-medium">{brandCount} brands</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right 5/12: Image & Frosted Glass Frame */}
            <div className="lg:col-span-5 relative flex justify-center lg:justify-end pt-2 pb-6 sm:pt-4">
              {/* Thin gold circle outline behind top-left */}
              <div className="absolute -top-8 -start-8 w-44 h-44 rounded-full border border-[#E0A950]/40 pointer-events-none hidden sm:block"></div>

              {/* Main Outer Frame with Thick Translucent Border */}
              <div className="relative rounded-[24px] sm:rounded-[40px] p-2 sm:p-3.5 bg-white/10 backdrop-blur-md border-[6px] sm:border-[14px] border-white/10 shadow-2xl max-w-xs sm:max-w-md w-full mx-auto lg:mx-0">
                {/* Inner Image Container */}
                <div className="relative rounded-[16px] sm:rounded-[26px] overflow-hidden aspect-[4/3] bg-[#022413]">
                  <img
                    src="/assets/camera.webp"
                    alt="Featured imaging and professional tech"
                    className="w-full h-full object-cover"
                    width={500}
                    height={500}
                  />

                  {/* Dark floating overlay card at bottom */}
                  <div className="absolute bottom-2.5 inset-x-2.5 sm:bottom-4 sm:inset-x-4 bg-[#052114]/90 backdrop-blur-md border border-white/10 rounded-[14px] sm:rounded-[20px] p-3.5 sm:p-6 text-white shadow-xl">
                    <span className="text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.2em] text-[#E0A950] block mb-1 sm:mb-2">
                      A better way to source
                    </span>
                    <p className="font-heading font-bold text-sm sm:text-[22px] text-white leading-snug">
                      Consumer electronics, made straightforward.
                    </p>
                  </div>
                </div>

                {/* White floating badge at bottom-left overlapping border */}
                <div className="absolute -bottom-4 start-2 sm:-bottom-6 sm:-start-6 bg-white text-[#0B1D14] px-3.5 py-2 sm:px-5 sm:py-3.5 rounded-[16px] sm:rounded-[22px] shadow-2xl flex items-center gap-2.5 sm:gap-3.5 border border-black/5 z-20">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs text-[#718078] font-medium leading-tight mb-0.5 sm:mb-1">
                      Regional hub
                    </span>
                    <span className="text-xs sm:text-base font-bold text-[#0B1D14] leading-tight">
                      Dubai, UAE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brands in the catalogue scrolling strip */}
      <section className="w-full bg-white border-y border-[#ECEFEC] py-[24px]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 flex items-center gap-8">
          {/* Left label: 12px, medium weight, grey #7A867F. Never shrinks. Hidden on phones, visible from md (768px) up */}
          <span className="text-[12px] font-medium text-[#7A867F] shrink-0 hidden md:block select-none whitespace-nowrap">
            Brands in the catalogue
          </span>

          {/* Scrolling area: fills remaining width, hides overflow, mask-image gradient fade edges */}
          <div className="flex-1 overflow-hidden marquee-mask">
            <div className="flex items-center gap-12 animate-marquee hover:[animation-play-state:paused]">
              {/* First list copy */}
              <div className="flex items-center gap-12 shrink-0">
                {homeBrands.map((b) => (
                  <Link
                    key={`brand-1-${b}`}
                    to={`/products?brand=${encodeURIComponent(b)}`}
                    className="inline-block font-heading text-[18px] font-medium text-[#A3ADA7] hover:text-black hover:font-bold hover:scale-110 transition-all duration-200 whitespace-nowrap cursor-pointer origin-center"
                    data-testid={`brand-marquee-${b.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    {b}
                  </Link>
                ))}
              </div>

              {/* Second identical copy with aria-hidden="true" for infinite continuous loop */}
              <div className="flex items-center gap-12 shrink-0" aria-hidden="true">
                {homeBrands.map((b, idx) => (
                  <Link
                    key={`brand-2-${b}-${idx}`}
                    to={`/products?brand=${encodeURIComponent(b)}`}
                    tabIndex={-1}
                    className="inline-block font-heading text-[18px] font-medium text-[#A3ADA7] hover:text-black hover:font-bold hover:scale-110 transition-all duration-200 whitespace-nowrap cursor-pointer origin-center"
                  >
                    {b}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 lg:py-28 w-full">
        {/* Header row: side by side from 640px, aligned to bottom, 40px space below */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#A0732A] block">
              EXPLORE THE RANGE
            </span>
            <h2 className="font-heading text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#0E1A14] mt-3">
              Shop by category
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex items-center gap-[6px] hover:gap-[10px] transition-all duration-200 text-[14px] font-semibold text-[#033D21] self-start sm:self-auto"
            data-testid="category-all-link"
          >
            <span>{t.allProducts || 'All products'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        {/* Horizontal Category Tiles Grid: 1 col on phones, 2 from 640px, 3 from 1024px, 12px gap */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DISPLAY_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat];

            return (
              <Link
                key={cat}
                to={`/products?category=${encodeURIComponent(cat)}`}
                className="group flex items-center gap-4 p-3 rounded-[20px] bg-[#F5F7F5] hover:bg-[#EEF3EF] transition-colors duration-200"
                data-testid={`category-tile-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {/* Left 80x80px photo with 16px rounded corners, object-cover, lazy-loaded, zooms 110% on hover */}
                <div className="w-[80px] h-[80px] rounded-[16px] overflow-hidden shrink-0 bg-[#E5EBE7]">
                  <img
                    src={CATEGORY_IMAGE_MAP[cat]}
                    alt={`${cat} category`}
                    loading="lazy"
                    width={80}
                    height={80}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                </div>

                {/* Middle info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading text-[16px] font-semibold text-[#0E1A14] truncate">
                    {cat}
                  </h3>
                  <p className="text-[14px] text-[#7A867F] mt-0.5">
                    {count !== undefined ? `${count} products` : 'View products'}
                  </p>
                </div>

                {/* Right 36x36px white circle with 16px dark-green arrow */}
                <div className="w-[36px] h-[36px] rounded-full bg-white flex items-center justify-center shrink-0 me-2 shadow-xs transition-transform duration-200 group-hover:translate-x-[2px] rtl:group-hover:-translate-x-[2px]">
                  <ArrowRight className="w-4 h-4 text-[#033D21] rtl:rotate-180" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Products Band */}
      <section className="bg-[#F0F4F1] py-16 sm:py-20 border-y border-[#E5EBE7]">
        <div className="max-w-site mx-auto px-4 sm:px-6 w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
                A considered selection
              </span>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0B1D14] mb-1">
                Featured products
              </h2>
              <p className="text-sm text-[#5C7065]">
                Price on request · Enquire for current availability
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-semibold text-[#033D21] hover:text-[#07532D] flex items-center gap-1 group transition-colors self-start sm:self-auto"
              data-testid="featured-all-link"
            >
              <span>View full catalogue</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* 8 Featured product cards: 1 col on mobile, 2 on tablet, 4 on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredList.map((product) => (
              <ProductCard key={product.sku} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Whitefield */}
      <section className="max-w-site mx-auto px-4 sm:px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column (5/12) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B]">
              Why Whitefield
            </span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0B1D14] leading-tight">
              A dependable source for the products your customers want.
            </h2>
            <p className="text-[#5C7065] text-base leading-relaxed">
              From first enquiry to supply planning, connect with a team focused on practical trade relationships and a broad electronics range.
            </p>
          </div>

          {/* Right Column (7/12) - 3 White Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex flex-col gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#E8F4EC] flex items-center justify-center text-[#033D21]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                Genuine products
              </h3>
              <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                A curated range from established consumer electronics brands.
              </p>
            </div>

            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex flex-col gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#E8F4EC] flex items-center justify-center text-[#033D21]">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                UAE stock enquiries
              </h3>
              <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                Ask the Dubai-based team about current availability and lead times.
              </p>
            </div>

            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex flex-col gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#E8F4EC] flex items-center justify-center text-[#033D21]">
                <CircleDollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                Trade pricing
              </h3>
              <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                Request a quote for the quantities and products your business needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Enquiry Banner */}
      <section className="max-w-site mx-auto px-4 sm:px-6 w-full">
        <div className="rounded-[28px] sm:rounded-[32px] bg-[#033D21] text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-xl">
          <div className="max-w-2xl flex flex-col gap-5 relative z-10">
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#F2C777]">
              Start a conversation
            </span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white leading-tight">
              Need a specific product or a trade quote?
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Tell us what you are sourcing and the team can follow up on availability and pricing.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                to="/contact"
                className="px-7 py-3.5 rounded-full bg-[#E0A950] hover:bg-[#F2C777] text-[#022413] font-semibold text-sm flex items-center justify-center transition-all shadow-md"
                data-testid="banner-quote-btn"
              >
                {t.requestQuote}
              </Link>
              <Link
                to="/about"
                className="px-7 py-3.5 rounded-full border border-white/60 hover:border-white hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
                data-testid="banner-about-btn"
              >
                <span>About Whitefield</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
