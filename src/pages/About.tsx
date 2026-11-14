import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Users, MapPin } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';

export const About: React.FC = () => {
  const { brands } = useProducts();

  useEffect(() => {
    document.title = 'About Whitefield Trading | Dubai Electronics Distribution';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Learn about Whitefield Trading Co. L.L.C., a Dubai-based consumer electronics distributor bridging global brands with regional trade and retail partners.'
      );
    }
  }, []);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      {/* 1. Hero Section */}
      <section
        className="relative overflow-hidden min-h-[460px] flex items-center bg-[#033D21]"
        style={{
          background: `linear-gradient(110deg, rgba(3,61,33,0.96) 0%, rgba(2,36,19,0.91) 55%, rgba(2,36,19,0.50) 100%)`,
        }}
      >
        {/* warehouse.webp at 25% opacity */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/warehouse.webp"
            alt="Whitefield Trading distribution facility"
            className="w-full h-full object-cover opacity-25"
            width={1440}
            height={600}
          />
        </div>

        <div className="relative z-10 max-w-site mx-auto px-4 sm:px-6 py-16 md:py-20 w-full animate-hero-fade-rise">
          <div className="max-w-2xl flex flex-col gap-4 text-white">
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#F2C777]">
              About Whitefield
            </span>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl leading-tight text-white">
              A Dubai trading partner for the technology people rely on.
            </h1>
            <p className="text-white/80 text-base sm:text-lg leading-relaxed">
              Whitefield Trading Co. L.L.C. brings together a broad electronics catalogue and a direct enquiry path for business and retail supply.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Story & Focus Columns */}
      <section className="max-w-site mx-auto px-4 sm:px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Story (left 7/12) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B]">
              Our story
            </span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0B1D14] leading-tight">
              Built around useful connections between brands and buyers.
            </h2>
            <div className="flex flex-col gap-4 text-base text-[#5C7065] leading-relaxed">
              <p>
                Whitefield Trading is based in Dubai, a regional centre for commerce and distribution. The company's catalogue spans consumer electronics, imaging, computing, gaming and everyday accessories from internationally recognised brands.
              </p>
              <p>
                The team supports enquiries from both trade buyers and retail customers. Rather than showing unverified online prices, the catalogue invites customers to request current availability and pricing directly.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-sm transition-all shadow-md"
                data-testid="about-contact-btn"
              >
                <span>Talk to the team</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3 Right Focus Cards (right 5/12) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0 mt-0.5">
                <Truck className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                  Trading &amp; distribution
                </h3>
                <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                  A broad supply range for sourcing conversations and product availability enquiries.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0 mt-0.5">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                  B2B &amp; retail supply
                </h3>
                <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                  The catalogue is designed for both business purchasing and retail product enquiries.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[20px] border border-[#E5EBE7] shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-heading font-bold text-lg text-[#0B1D14]">
                  Dubai location
                </h3>
                <p className="text-xs sm:text-sm text-[#5C7065] leading-relaxed">
                  Connect with Whitefield Trading Co. L.L.C. in Dubai, United Arab Emirates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Brands We Carry Band */}
      <section className="bg-[#F0F4F1] py-16 sm:py-20 border-y border-[#E5EBE7]">
        <div className="max-w-site mx-auto px-4 sm:px-6 w-full flex flex-col gap-8">
          <div className="max-w-xl">
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
              The range
            </span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#0B1D14] mb-2">
              Brands we carry
            </h2>
            <p className="text-sm text-[#5C7065]">
              Brands below are drawn from the supplied product catalogue.
            </p>
          </div>

          {/* All 32 brands as white pills */}
          <div className="flex flex-wrap gap-3">
            {brands.map((b) => (
              <Link
                key={b}
                to={`/products?brand=${encodeURIComponent(b)}`}
                className="px-4 py-2 bg-white rounded-full border border-[#E5EBE7] text-xs sm:text-sm font-semibold text-[#0B1D14] hover:border-[#033D21] hover:text-[#033D21] shadow-xs transition-all"
                data-testid={`about-brand-pill-${b.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {b}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
