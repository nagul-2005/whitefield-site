import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ArrowUpRight } from 'lucide-react';
import { Product } from '../types';
import { CONTACT_SETTINGS } from '../config/site';
import { useLanguage } from '../context/LanguageContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { t } = useLanguage();
  const whatsAppUrl = CONTACT_SETTINGS.getProductWhatsAppUrl(product.name, product.sku);

  return (
    <div
      className="product-card-hover group bg-white border border-[#E5EBE7] rounded-[16px] overflow-hidden flex flex-col justify-between"
      data-testid={`product-card-${product.sku}`}
    >
      <div>
        {/* 4:3 Image Container with Overlays */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0F4F1]">
          <img
            src={product.image}
            alt={`${product.name} representative display`}
            loading="lazy"
            width={400}
            height={300}
            className="img-zoom w-full h-full object-cover"
          />
          {/* Bottom-left pill: Representative image */}
          <span className="absolute bottom-2.5 start-2.5 bg-white/95 text-[#0B1D14] text-[10px] font-medium px-2 py-0.5 rounded-full shadow-sm backdrop-blur-xs">
            Representative image
          </span>
          {/* Top-right pill: Display Category */}
          <span className="absolute top-2.5 end-2.5 bg-[#F5EDE0] text-[#5E3D0A] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
            {product.displayCategory}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-col gap-2">
          {/* Brand & SKU */}
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="uppercase font-bold text-[#033D21] tracking-wider truncate">
              {product.brand}
            </span>
            <span className="font-mono text-[11px] text-[#718078] shrink-0">
              {product.sku}
            </span>
          </div>

          {/* Product Name */}
          <Link
            to={`/products/${product.sku}`}
            className="font-heading font-semibold text-[#0B1D14] text-[15px] leading-snug line-clamp-2 hover:text-[#033D21] transition-colors"
            data-testid={`product-link-${product.sku}`}
            title={product.name}
          >
            {product.name}
          </Link>

          {/* Model (if present) */}
          {product.model && (
            <p className="font-mono text-xs text-[#5C7065] truncate">
              Model {product.model}
            </p>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-4 pb-4">
        <div className="border-t border-[#E5EBE7] pt-3 pb-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#033D21]">
            {t.priceOnRequest}
          </span>
          <Link
            to={`/products/${product.sku}`}
            className="inline-flex items-center gap-0.5 text-xs font-medium text-[#5C7065] hover:text-[#033D21] transition-colors"
            data-testid={`product-details-${product.sku}`}
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Full-width WhatsApp button */}
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-3 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-[#022413] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
          data-testid={`product-whatsapp-${product.sku}`}
        >
          <MessageSquare className="w-3.5 h-3.5 fill-current" />
          <span>WhatsApp enquiry</span>
        </a>
      </div>
    </div>
  );
};
