import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Mail, MessageSquare, MapPin, Phone, ExternalLink, Send, ArrowLeft, Copy, Check } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);
  const [preparedDraft, setPreparedDraft] = useState<{
    subject: string;
    body: string;
    mailtoUrl: string;
    gmailUrl: string;
    whatsappUrl: string;
  } | null>(null);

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

    const rawSubject = `Trade enquiry — ${product || 'General Catalogue'}`;
    const bodyContent = [
      `Trade Enquiry for Whitefield Trading Co. L.L.C.:`,
      `-----------------------------------------`,
      `Client Name: ${name}`,
      `Contact Phone: ${phone}`,
      `Contact Email: ${email}`,
      `Product: ${product || 'General Range'}`,
      `Required Quantity: ${quantity}`,
      ``,
      `Additional Notes / Message:`,
      message || '(No additional message provided)',
    ].join('\n');

    const mailtoUrl = `mailto:${CONTACT_SETTINGS.email}?subject=${encodeURIComponent(rawSubject)}&body=${encodeURIComponent(bodyContent)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_SETTINGS.email)}&su=${encodeURIComponent(rawSubject)}&body=${encodeURIComponent(bodyContent)}`;
    const whatsappUrl = `https://wa.me/${CONTACT_SETTINGS.whatsappNumber}?text=${encodeURIComponent(`Hello Whitefield Trading, I would like to submit a trade enquiry:\n\n*Name:* ${name}\n*Phone:* ${phone}\n*Email:* ${email}\n*Product:* ${product || 'General range'}\n*Quantity:* ${quantity}\n*Notes:* ${message || 'Please contact me regarding current wholesale availability.'}`)}`;

    setPreparedDraft({
      subject: rawSubject,
      body: bodyContent,
      mailtoUrl,
      gmailUrl,
      whatsappUrl,
    });
    setSubmittedFeedback(true);

    // Attempt to trigger mail client directly
    try {
      const a = document.createElement('a');
      a.href = mailtoUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.warn('Mail client pop-up blocked or no default app configured.', err);
    }
  };

  const handleCopyDraft = () => {
    if (preparedDraft) {
      navigator.clipboard.writeText(
        `To: ${CONTACT_SETTINGS.email}\nSubject: ${preparedDraft.subject}\n\n${preparedDraft.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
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

              {submittedFeedback && preparedDraft && (
                <div className="p-4 sm:p-5 bg-[#E8F4EC] border border-[#D8E1DA] rounded-2xl flex flex-col gap-3.5 animate-in fade-in">
                  <div className="flex items-center gap-2 text-[#033D21] font-bold text-sm">
                    <Check className="w-4 h-4 text-[#169C51]" />
                    <span>Your enquiry draft is ready!</span>
                  </div>

                  <p className="text-xs text-[#5C7065] leading-relaxed">
                    If your desktop mail app didn't open automatically, choose how you would like to send your enquiry:
                  </p>

                  {/* Send Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {/* Option 1: Gmail Web */}
                    <a
                      href={preparedDraft.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D8E1DA] hover:border-[#033D21] text-[#033D21] font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-red-500" />
                      <span>Open in Gmail Web</span>
                      <ExternalLink className="w-3 h-3 text-[#718078]" />
                    </a>

                    {/* Option 2: Default Mail App (mailto) */}
                    <a
                      href={preparedDraft.mailtoUrl}
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D8E1DA] hover:border-[#033D21] text-[#033D21] font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      <Send className="w-3.5 h-3.5 text-[#033D21]" />
                      <span>Open in Mail App</span>
                    </a>

                    {/* Option 3: WhatsApp */}
                    <a
                      href={preparedDraft.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-[#169C51] hover:bg-[#128343] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5 fill-current" />
                      <span>Send via WhatsApp</span>
                    </a>

                    {/* Option 4: Copy to Clipboard */}
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D8E1DA] hover:border-[#033D21] text-[#033D21] font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#5C7065]" />
                          <span>Copy Enquiry Text</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Draft Preview Accordion */}
                  <div className="mt-1 bg-white p-3 rounded-xl border border-[#D8E1DA] text-[11px] font-mono text-[#5C7065] whitespace-pre-wrap max-h-36 overflow-y-auto">
                    {`To: ${CONTACT_SETTINGS.email}\nSubject: ${preparedDraft.subject}\n\n${preparedDraft.body}`}
                  </div>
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
