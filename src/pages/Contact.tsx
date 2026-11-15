import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Mail, MessageSquare, MapPin, Phone, ExternalLink, Send, ArrowLeft } from 'lucide-react';
import { CONTACT_SETTINGS } from '../config/site';
import { useProducts } from '../hooks/useProducts';

export const Contact: React.FC = () => {
  const [searchParams] = useSearchParams();
  const productSkuParam = searchParams.get('product') || '';
  const { products } = useProducts();

  const selectedProduct = useMemo(() => {
    if (!productSkuParam) return undefined;
    return products.find(p => p.sku.toLowerCase() === productSkuParam.toLowerCase());
  }, [products, productSkuParam]);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [submittedFeedback, setSubmittedFeedback] = useState(false);

  // Pre-fill product if ?product={sku} provided
  useEffect(() => {
    if (selectedProduct) {
      setProduct(`${selectedProduct.name} (${selectedProduct.sku})`);
    } else if (productSkuParam) {
      setProduct(`SKU: ${productSkuParam}`);
    }
  }, [selectedProduct, productSkuParam]);

  // SEO
  useEffect(() => {
    document.title = 'Contact Whitefield Trading | Request a Trade Quote';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Contact Whitefield Trading Co. L.L.C. in Dubai, UAE for consumer electronics trade enquiries, quotes, and product availability.'
      );
    }
  }, []);

  const handlePrepareEmail = (e: React.FormEvent) => {
    e.preventDefault();

    const subject = encodeURIComponent(`Trade enquiry — ${product || 'General Catalogue'}`);
    const bodyContent = [
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Product: ${product}`,
      `Quantity: ${quantity}`,
      ``,
      `Message:`,
      message || '(No additional message provided)',
    ].join('\n');

    const mailtoUrl = `mailto:${CONTACT_SETTINGS.email}?subject=${subject}&body=${encodeURIComponent(bodyContent)}`;

    window.location.href = mailtoUrl;
    setSubmittedFeedback(true);
  };

  return (
    <div className="max-w-site mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col gap-10">
      {/* Header */}
      <div className="max-w-2xl">
        <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
          We're here to help
        </span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-[#0B1D14] mb-3">
          Let's talk supply.
        </h1>
        <p className="text-[#5C7065] text-base leading-relaxed">
          Tell us what you're looking for and how to reach you. We'll follow up about current availability and pricing.
        </p>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column (5/12): Contact Info & Map */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Contact Details Card */}
          <div className="bg-white p-6 rounded-[24px] border border-[#E5EBE7] shadow-xs flex flex-col gap-5">
            <h2 className="font-heading font-bold text-lg text-[#0B1D14]">
              Contact details
            </h2>

            <div className="flex flex-col gap-4 text-sm">
              {/* Phone */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-[#5C7065] block">Phone</span>
                  <a
                    href={`tel:${CONTACT_SETTINGS.whatsappNumber}`}
                    className="text-[#033D21] font-semibold hover:underline"
                    data-testid="contact-phone-link"
                  >
                    {CONTACT_SETTINGS.phoneDisplay}
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-[#5C7065] block">Email</span>
                  <a
                    href={`mailto:${CONTACT_SETTINGS.email}`}
                    className="text-[#033D21] font-semibold hover:underline"
                    data-testid="contact-email-link"
                  >
                    {CONTACT_SETTINGS.email}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-[#5C7065] block">WhatsApp</span>
                  <a
                    href={CONTACT_SETTINGS.getGeneralWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#033D21] font-semibold hover:underline"
                    data-testid="contact-whatsapp-link"
                  >
                    Message the trade desk
                  </a>
                </div>
              </div>

              {/* Address / Location */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E8F4EC] text-[#033D21] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-[#5C7065] block">Address & Location</span>
                  <span className="text-[#0B1D14] font-medium block">
                    {CONTACT_SETTINGS.locationDetail}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5EBE7] text-xs text-[#718078] leading-relaxed">
              Business phone and WhatsApp numbers must be confirmed before launch; the WhatsApp link currently uses a placeholder number.
            </div>
          </div>

          {/* Find us in Dubai Card with Embedded Map */}
          <div className="bg-white p-6 rounded-[24px] border border-[#E5EBE7] shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-[#0B1D14]">
                  Find us in Dubai
                </h3>
                <span className="text-xs text-[#5C7065]">
                  Map area shown for Dubai, UAE
                </span>
              </div>
              <a
                href={CONTACT_SETTINGS.mapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#033D21] hover:text-[#07532D] inline-flex items-center gap-1 transition-colors"
                data-testid="contact-open-map-link"
              >
                <span>Open map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Embedded Google Map iframe, 256px tall, lazy loaded */}
            <div className="w-full h-64 rounded-xl overflow-hidden border border-[#E5EBE7] bg-[#F0F4F1]">
              <iframe
                title="Whitefield Trading Location - Dubai, UAE"
                src={CONTACT_SETTINGS.mapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>

        {/* Right Column (7/12): Enquiry Form Card */}
        <div className="lg:col-span-7 bg-white p-7 sm:p-9 rounded-[28px] border border-[#E5EBE7] shadow-xs flex flex-col gap-6">
          <div>
            <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
              Request a quote
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0B1D14] mb-1">
              Send a product enquiry
            </h2>
            <p className="text-sm text-[#5C7065]">
              Share a few details and an email draft will be prepared for you.
            </p>
          </div>

          {/* Pre-filled product banner if ?product={sku} */}
          {selectedProduct && (
            <div className="p-3.5 rounded-xl bg-[#E8F4EC] border border-[#D8E1DA] flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-[#033D21] font-medium">
                Enquiring about <strong className="font-bold">{selectedProduct.name}</strong> · <span className="font-mono">{selectedProduct.sku}</span>
              </span>
              <Link
                to={`/products/${selectedProduct.sku}`}
                className="text-[#033D21] font-semibold underline underline-offset-2 shrink-0 flex items-center gap-1"
                data-testid="contact-enquiring-product-link"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>View item</span>
              </Link>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handlePrepareEmail} className="flex flex-col gap-4">
            {/* Name & Phone side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#0B1D14]">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
                  data-testid="contact-form-name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#0B1D14]">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+971 50 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
                  data-testid="contact-form-phone"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#0B1D14]">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
                data-testid="contact-form-email"
              />
            </div>

            {/* Product & Quantity side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#0B1D14]">
                  Product
                </label>
                <input
                  type="text"
                  placeholder="Specific model, SKU or item"
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
                  data-testid="contact-form-product"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#0B1D14]">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
                  data-testid="contact-form-quantity"
                />
              </div>
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#0B1D14]">
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Share your delivery destination, required lead time, or additional specification questions..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="px-4 py-2.5 text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all resize-y"
                data-testid="contact-form-message"
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex flex-col gap-3">
              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md"
                data-testid="contact-form-submit"
              >
                <Send className="w-4 h-4" />
                <span>Prepare email enquiry</span>
              </button>

              {submittedFeedback && (
                <div className="p-3 bg-[#E8F4EC] text-[#033D21] rounded-xl text-xs text-center font-medium animate-in fade-in">
                  Your email app should open with the enquiry ready to send.
                </div>
              )}

              <p className="text-[11px] text-[#718078] text-center leading-relaxed">
                This static form prepares an email in your mail app; it does not send or store your details.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
