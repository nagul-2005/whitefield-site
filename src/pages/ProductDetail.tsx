import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageSquare, ArrowRight, Check, ChevronRight } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { CONTACT_SETTINGS } from '../config/site';
import { extractKeyFeatures } from '../utils/csvParser';
import { useLanguage } from '../context/LanguageContext';

export const ProductDetail: React.FC = () => {
  const { sku } = useParams<{ sku: string }>();
  const { products, isLoading } = useProducts();
  const { t } = useLanguage();

  const product = useMemo(() => {
    if (!sku) return undefined;
    return products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
  }, [products, sku]);

  // Related products from same display category (up to 4, excluding current)
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(p => p.displayCategory === product.displayCategory && p.sku !== product.sku)
      .slice(0, 4);
  }, [products, product]);

  const keyFeatures = useMemo(() => {
    if (!product) return [];
    if (product.aiContent?.features && product.aiContent.features.length > 0) {
      return product.aiContent.features;
    }
    return extractKeyFeatures(product.name);
  }, [product]);

  useEffect(() => {
    if (product) {
      document.title = product.aiContent?.seo_title || `${product.name} | Whitefield Trading`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          product.aiContent?.meta_description ||
            `Enquire about ${product.name} (SKU: ${product.sku}) from Whitefield Trading in Dubai. Trade availability and wholesale pricing on request.`
        );
      }
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="max-w-site mx-auto px-4 py-20 text-center text-[#5C7065]">
        Loading product details...
      </div>
    );
  }

  // Unknown SKU state
  if (!product) {
    return (
      <div className="max-w-site mx-auto px-4 py-24 text-center flex flex-col items-center justify-center gap-4">
        <h1 className="font-heading font-bold text-3xl text-[#0B1D14]">
          We couldn't find that product.
        </h1>
        <p className="text-[#5C7065] text-sm max-w-md">
          The requested SKU does not exist in our current product catalog or may have been updated.
        </p>
        <Link
          to="/products"
          className="mt-2 px-7 py-3 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-sm transition-all"
          data-testid="detail-not-found-back"
        >
          Return to products
        </Link>
      </div>
    );
  }

  const whatsAppUrl = CONTACT_SETTINGS.getProductWhatsAppUrl(product.name, product.sku);

  // Table rows: hide any row whose value is empty
  const tableRows: { label: string; value?: string }[] = [
    { label: 'SKU', value: product.sku },
    { label: 'Brand', value: product.brand },
    { label: 'Model', value: product.model },
    { label: 'EAN', value: product.ean },
    { label: 'Category', value: product.displayCategory },
  ].filter(row => row.value && row.value.trim().length > 0);

  return (
    <div className="max-w-site mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-12">
      {/* Breadcrumb: Home / Products / {product name} */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-[#5C7065] flex-wrap">
        <Link
          to="/"
          className="hover:text-[#033D21] transition-colors"
          data-testid="detail-breadcrumb-home"
        >
          {t.home}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#718078]" />
        <Link
          to="/products"
          className="hover:text-[#033D21] transition-colors"
          data-testid="detail-breadcrumb-products"
        >
          {t.products}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#718078]" />
        <span className="text-[#0B1D14] font-medium truncate max-w-xs sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Column (5/12 or 6/12): Representative Category Image */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="relative aspect-[4/3] w-full rounded-[24px] overflow-hidden bg-[#F0F4F1] border border-[#E5EBE7] shadow-sm">
            <img
              src={product.image}
              alt={`${product.name} representative display`}
              className="w-full h-full object-cover"
              width={640}
              height={480}
            />
            {/* Caption on image */}
            <span className="absolute bottom-3 start-3 bg-white/95 text-[#0B1D14] text-xs font-semibold px-3 py-1 rounded-full shadow-sm backdrop-blur-xs">
              Representative category image
            </span>
          </div>
          <p className="text-xs text-[#718078] leading-relaxed">
            Product imagery is illustrative; product information is taken from the supplied catalogue.
          </p>
        </div>

        {/* Right Column (6/12): Details & Actions */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Brand & Category Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-[#E8F4EC] text-[#033D21] font-bold text-xs uppercase tracking-wider">
              {product.brand}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#F5EDE0] text-[#5E3D0A] font-semibold text-xs">
              {product.displayCategory}
            </span>
          </div>

          {/* Product Name */}
          <h1 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0B1D14] leading-tight">
            {product.name}
          </h1>

          {/* SKU & Price */}
          <div className="flex flex-col gap-1 pb-4 border-b border-[#E5EBE7]">
            <span className="font-mono text-sm text-[#718078]">
              SKU: {product.sku}
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#033D21] pt-1">
              {t.priceOnRequest}
            </div>
          </div>

          {product.aiContent?.meta_description ? (
            <div className="bg-[#F0F4F1] p-4 rounded-xl border border-[#E5EBE7] text-sm text-[#0B1D14] leading-relaxed">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#033D21] block mb-1">
                Product Summary
              </span>
              <p>{product.aiContent.meta_description}</p>
            </div>
          ) : (
            <p className="text-sm text-[#5C7065] leading-relaxed">
              Request a quote for current availability, quantity options and trade pricing. Details below reflect the supplied product record.
            </p>
          )}

          {/* Search Tags (if available) */}
          {product.aiContent?.search_tags && product.aiContent.search_tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#718078] uppercase tracking-wider me-1">Tags:</span>
              {product.aiContent.search_tags.map(tag => (
                <span key={tag} className="text-xs bg-[#E8F4EC] text-[#033D21] font-medium px-2.5 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch gap-4 pt-1">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-full bg-[#169C51] hover:bg-[#128343] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md"
              data-testid="detail-whatsapp-btn"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>Enquire on WhatsApp</span>
            </a>

            <Link
              to={`/contact?product=${product.sku}`}
              className="px-6 py-3.5 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-sm flex items-center justify-center transition-all shadow-md"
              data-testid="detail-quote-btn"
            >
              {t.requestQuote}
            </Link>
          </div>

          {/* Product Details Table (Hiding empty rows) */}
          <div className="mt-4 bg-white rounded-[20px] border border-[#E5EBE7] p-5 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#0B1D14] mb-3">
              Product details
            </h2>
            <div className="divide-y divide-[#E5EBE7] text-sm">
              {tableRows.map((row) => (
                <div key={row.label} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-[#5C7065] font-medium">{row.label}</span>
                  <span className="text-[#0B1D14] font-semibold text-end font-mono">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Features from the Listing */}
          <div className="bg-white rounded-[20px] border border-[#E5EBE7] p-5 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#0B1D14] mb-3">
              Key features from the listing
            </h2>
            {keyFeatures.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {keyFeatures.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs sm:text-sm text-[#0B1D14]">
                    <div className="w-4 h-4 rounded-full bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs sm:text-sm text-[#5C7065] italic">
                The supplied product record does not include separate feature specifications.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 pt-10 border-t border-[#E5EBE7] flex flex-col gap-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-1">
                Keep exploring
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0B1D14]">
                Related products
              </h2>
            </div>
            <Link
              to={`/products?category=${encodeURIComponent(product.displayCategory)}`}
              className="text-xs sm:text-sm font-semibold text-[#033D21] hover:text-[#07532D] flex items-center gap-1 group transition-colors"
              data-testid="detail-all-category-link"
            >
              <span>All {product.displayCategory}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.sku} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
