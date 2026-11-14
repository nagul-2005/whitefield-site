/**
 * Contact & Quotation Form Controller
 * Whitefield Trading Co. L.L.C.
 */

import { WHATSAPP_NUMBER, PHONE, EMAIL, ADDRESS, FORM_ENDPOINT } from './config.js';
import { formatWhatsAppLink, escapeHtml } from './layout.js';

class ContactApp {
  constructor() {
    this.products = [];
    this.form = document.getElementById('quotation-form');
    this.statusBox = document.getElementById('form-status-box');
  }

  async init() {
    this.setupStaticLinks();
    await this.loadProducts();
    this.handleUrlSku();
    this.bindEvents();
  }

  // Populate phone, email, whatsapp links from config
  setupStaticLinks() {
    const waBtns = document.querySelectorAll('.contact-wa-link');
    waBtns.forEach(btn => {
      btn.href = formatWhatsAppLink();
    });

    const phoneLinks = document.querySelectorAll('.contact-phone-link');
    phoneLinks.forEach(link => {
      const cleanPhone = PHONE.replace(/[^\d+]/g, '');
      link.href = `tel:${cleanPhone}`;
      link.textContent = PHONE;
    });

    const emailLinks = document.querySelectorAll('.contact-email-link');
    emailLinks.forEach(link => {
      link.href = `mailto:${EMAIL}`;
      link.textContent = EMAIL;
    });
  }

  // Load products for datalist suggestions
  async loadProducts() {
    try {
      const res = await fetch('data/products.json');
      if (!res.ok) throw new Error('Failed to load products for datalist');
      this.products = await res.json();

      const datalist = document.getElementById('product-suggestions');
      if (datalist) {
        datalist.innerHTML = this.products.map(p => `
          <option value="${escapeHtml(p.brand)} ${escapeHtml(p.name)} (SKU: ${escapeHtml(p.sku)})"></option>
        `).join('');
      }
    } catch (err) {
      console.warn('Could not load datalist products:', err);
    }
  }

  // Pre-fill form if ?sku= is present in URL
  handleUrlSku() {
    const params = new URLSearchParams(window.location.search);
    const skuParam = params.get('sku');
    if (!skuParam) return;

    const skuClean = skuParam.trim().toUpperCase();
    const productInput = document.getElementById('form-product');
    const quantityInput = document.getElementById('form-quantity');
    const messageInput = document.getElementById('form-message');

    if (quantityInput && !quantityInput.value) {
      quantityInput.value = '1';
    }

    if (this.products.length > 0) {
      const matched = this.products.find(p => p.sku.toUpperCase() === skuClean);
      if (matched && productInput) {
        productInput.value = `${matched.brand} ${matched.name} (SKU: ${matched.sku})`;
      } else if (productInput) {
        productInput.value = `SKU: ${skuClean}`;
      }
    } else if (productInput) {
      productInput.value = `SKU: ${skuClean}`;
    }

    if (messageInput && !messageInput.value) {
      messageInput.value = `Please confirm wholesale price, warranty coverage, and current UAE warehouse availability for SKU ${skuClean}.`;
    }

    // Scroll to form smoothly on mobile
    if (this.form) {
      this.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  bindEvents() {
    if (!this.form) return;

    this.form.addEventListener('submit', (e) => this.handleSubmit(e));

    // B2B Wholesale Quantity Tier Preset Buttons
    const tierBtns = this.form.querySelectorAll('.quantity-tier-btn');
    const quantityInput = document.getElementById('form-quantity');
    const messageInput = document.getElementById('form-message');

    tierBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tierBtns.forEach(b => {
          b.classList.remove('active');
          b.classList.remove('btn-primary');
          b.classList.add('btn-outline');
        });
        btn.classList.add('active');
        btn.classList.remove('btn-outline');
        btn.classList.add('btn-primary');

        const qty = btn.dataset.qty;
        const tier = btn.dataset.tier;
        if (quantityInput) {
          quantityInput.value = qty;
        }

        // Add a helpful note if message input is empty or boilerplate
        if (messageInput && (!messageInput.value || messageInput.value.includes('Order Tier:'))) {
          messageInput.value = `Quotation request for ${tier} volume (${qty} units). Please confirm stock availability, wholesale price, and UAE dispatch timing.`;
        }
      });
    });

    // Clear validation error on input
    const inputs = this.form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        const errEl = document.getElementById(`${input.id}-error`);
        if (errEl) {
          errEl.classList.remove('visible');
          errEl.textContent = '';
        }
      });
    });
  }

  validateForm() {
    let isValid = true;
    let firstInvalid = null;

    const name = document.getElementById('form-name');
    const phone = document.getElementById('form-phone');
    const email = document.getElementById('form-email');
    const quantity = document.getElementById('form-quantity');
    const botcheck = document.getElementById('form-botcheck');

    // Honeypot spam check
    if (botcheck && botcheck.value.trim() !== '') {
      return { isValid: false, isSpam: true };
    }

    // Name validation
    if (!name.value.trim() || name.value.trim().length < 2) {
      this.showFieldError('form-name', 'Please enter your full name or company name.');
      isValid = false;
      if (!firstInvalid) firstInvalid = name;
    }

    // Phone validation
    const phoneRegex = /^[\d\s+\-().]{7,20}$/;
    if (!phone.value.trim() || !phoneRegex.test(phone.value.trim())) {
      this.showFieldError('form-phone', 'Please enter a valid phone number (at least 7 digits).');
      isValid = false;
      if (!firstInvalid) firstInvalid = phone;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
      this.showFieldError('form-email', 'Please enter a valid email address.');
      isValid = false;
      if (!firstInvalid) firstInvalid = email;
    }

    // Quantity validation
    if (!quantity.value || parseInt(quantity.value, 10) < 1) {
      this.showFieldError('form-quantity', 'Quantity must be at least 1.');
      isValid = false;
      if (!firstInvalid) firstInvalid = quantity;
    }

    if (firstInvalid) {
      firstInvalid.focus();
    }

    return { isValid, isSpam: false };
  }

  showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errEl = document.getElementById(`${fieldId}-error`);
    if (input) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add('visible');
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const { isValid, isSpam } = this.validateForm();
    if (isSpam) {
      // Silently discard spam bots with simulated success
      this.showSuccessMessage('Quotation request submitted successfully.');
      this.form.reset();
      return;
    }

    if (!isValid) return;

    const submitBtn = document.getElementById('form-submit-btn');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Send Quotation Request';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="spinner" aria-hidden="true" style="display:inline-block; animation:spin 1s linear infinite;">⏳</span>
        Submitting...
      `;
    }

    const formData = {
      name: document.getElementById('form-name').value.trim(),
      phone: document.getElementById('form-phone').value.trim(),
      email: document.getElementById('form-email').value.trim(),
      product: document.getElementById('form-product').value.trim() || 'General Inquiry',
      quantity: document.getElementById('form-quantity').value.trim() || '1',
      message: document.getElementById('form-message').value.trim() || 'No additional notes',
      timestamp: new Date().toISOString()
    };

    // Pre-build WhatsApp and Mailto fallback URLs
    const waMessage = 
      `Hello Whitefield Trading, I would like to request a quotation:\n\n` +
      `*Name:* ${formData.name}\n` +
      `*Phone:* ${formData.phone}\n` +
      `*Email:* ${formData.email}\n` +
      `*Product:* ${formData.product}\n` +
      `*Quantity:* ${formData.quantity}\n` +
      `*Message:* ${formData.message}`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

    const mailSubject = encodeURIComponent(`Quotation Request: ${formData.product} (Qty: ${formData.quantity})`);
    const mailBody = encodeURIComponent(
      `Hello Whitefield Trading Team,\n\n` +
      `Please provide price and availability for the following inquiry:\n\n` +
      `Name: ${formData.name}\n` +
      `Phone: ${formData.phone}\n` +
      `Email: ${formData.email}\n` +
      `Product: ${formData.product}\n` +
      `Quantity: ${formData.quantity}\n\n` +
      `Notes / Message:\n${formData.message}\n\n` +
      `Best regards,\n${formData.name}`
    );
    const mailtoUrl = `mailto:${EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    const isPlaceholderEndpoint = !FORM_ENDPOINT || 
                                  FORM_ENDPOINT.includes('placeholder') || 
                                  FORM_ENDPOINT.includes('example.com');

    // If using a placeholder endpoint, show fallback options immediately
    if (isPlaceholderEndpoint) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
      this.showFallbackMessage(formData, waUrl, mailtoUrl, true);
      return;
    }

    // Try posting to real Formspree endpoint
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        this.showSuccessMessage(formData.name);
        this.form.reset();
      } else {
        throw new Error(`Endpoint returned status ${response.status}`);
      }
    } catch (err) {
      console.warn('Form submission fetch failed, switching to fallback:', err);
      this.showFallbackMessage(formData, waUrl, mailtoUrl, false);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    }
  }

  showSuccessMessage(clientName) {
    if (!this.statusBox) return;

    this.statusBox.className = 'form-status-box status-success visible';
    this.statusBox.innerHTML = `
      <div class="status-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        <span>Quotation Request Received!</span>
      </div>
      <p class="status-desc">
        Thank you, <strong>${escapeHtml(clientName)}</strong>. Your quotation request has been successfully transmitted to Whitefield Trading. Our Deira sales team will review stock availability and contact you shortly.
      </p>
    `;
    this.statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  showFallbackMessage(formData, waUrl, mailtoUrl, isPlaceholder) {
    if (!this.statusBox) return;

    this.statusBox.className = 'form-status-box status-fallback visible';
    this.statusBox.innerHTML = `
      <div class="status-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <span>Your Enquiry is Ready to Send!</span>
      </div>
      <p class="status-desc">
        ${isPlaceholder 
          ? 'Form endpoint is currently configured in demo mode. Choose your preferred instant channel to submit your pre-filled inquiry directly to our sales desk:' 
          : 'Network connection to the online form service timed out. Please send your pre-filled inquiry via WhatsApp or direct email:'}
      </p>
      <div class="status-actions">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.93 11.93 0 0012.04 0C5.43 0 .07 5.37.07 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.21-1.63a11.94 11.94 0 005.83 1.51h.01c6.61 0 11.97-5.37 11.97-11.98 0-3.2-.12-6.22-3.5-8.42zm-8.48 18.36h-.01a9.92 9.92 0 01-5.06-1.39l-.36-.21-3.76.99 1-3.66-.23-.38a9.94 9.94 0 01-1.52-5.21c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.15 1.03 7.03 2.91 1.87 1.88 2.9 4.38 2.9 7.03 0 5.48-4.46 9.94-9.94 9.94zm5.45-7.44c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.52-.08-.15-.68-1.64-.93-2.25-.25-.59-.5-.51-.68-.52h-.58c-.2 0-.52.07-.8.38-.27.3-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/></svg>
          Send via WhatsApp
        </a>
        <a href="${mailtoUrl}" class="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          Send via Email
        </a>
      </div>
      <div style="margin-block-start: var(--space-sm); font-size: var(--text-xs); color: #8D6E63;">
        💡 <em>To set up a live serverless form backend, replace <code>FORM_ENDPOINT</code> in <code>assets/js/config.js</code> with your Formspree endpoint (e.g., <code>https://formspree.io/f/xyz...</code>).</em>
      </div>
    `;
    this.statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

if (typeof document !== 'undefined') {
  const startContact = () => {
    const contact = new ContactApp();
    contact.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startContact);
  } else {
    startContact();
  }
}
