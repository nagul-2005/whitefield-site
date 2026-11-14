import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const NotFound: React.FC = () => {
  useEffect(() => {
    document.title = '404 - Not Found | Whitefield Trading';
  }, []);

  return (
    <div className="max-w-site mx-auto px-4 py-24 sm:py-32 flex flex-col items-center justify-center text-center gap-5">
      <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#9C6B1B]">
        404 · NOT FOUND
      </span>
      <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#0B1D14]">
        This page isn't here.
      </h1>
      <p className="text-sm sm:text-base text-[#5C7065] max-w-md leading-relaxed">
        Return to the catalogue or contact Whitefield Trading for help.
      </p>
      <div className="pt-3">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-sm transition-all shadow-md"
          data-testid="not-found-browse-btn"
        >
          <span>Browse products</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
