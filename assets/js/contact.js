/**
 * Contact Page Logic
 * Whitefield Trading Co. L.L.C.
 */
import { renderHeader, renderFooter, renderFloatingWhatsApp } from './layout.js';
import { FORM_ENDPOINT, WHATSAPP_NUMBER, EMAIL } from './config.js';

async function initContact() {
  renderHeader();
  renderFooter();
  renderFloatingWhatsApp();

  const params = new URLSearchParams(window.location.search);
  const skuParam = params.get('sku');
  const nameParam = params.get('name');

  const productInput = document.getElementById('form-product');
  if (productInput) {
    if (skuParam && nameParam) {
      productInput.value = `${nameParam} (SKU: ${skuParam})`;
    } else if (skuParam) {
      productInput.value = `SKU: ${skuParam}`;
    }
  }

  // Populate datalist from products.json
  try {
    const res = await fetch('data/products.json');
    const products = await res.json();
    const dataList = document.getElementById('product-suggestions');
    if (dataList) {
      products.forEach(p => {
        const opt = document.createElement('option');
        opt.value = `${p.short_name} (${p.sku})`;
        dataList.appendChild(opt);
      });
    }
  } catch (e) {
    // Ignore
  }

  // Handle Form Submission
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const fallbackBox = document.getElementById('fallback-options');
  const fallbackWa = document.getElementById('fallback-whatsapp');
  const fallbackMail = document.getElementById('fallback-email');
  const submitBtn = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      // Check honeypot
      if (data._gotcha) {
        return;
      }

      const formattedMsg = `New Trade Enquiry:
Name: ${data.name}
Phone: ${data.phone}
Email: ${data.email}
Product: ${data.product || 'General range inquiry'}
Quantity: ${data.quantity || 'Unspecified'}
Type: ${data.type}
Message: ${data.message || 'None'}`;

      // Prepare fallback links
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedMsg)}`;
      const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent("Trade Enquiry: " + (data.product || "Whitefield Trading"))}&body=${encodeURIComponent(formattedMsg)}`;

      if (fallbackWa) fallbackWa.href = waUrl;
      if (fallbackMail) fallbackMail.href = mailtoUrl;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      // Check if FORM_ENDPOINT is active
      const isPlaceholder = FORM_ENDPOINT.includes('placeholder') || !FORM_ENDPOINT.startsWith('http');

      if (isPlaceholder) {
        // Immediate fallback trigger
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Enquiry';
        feedback.className = 'p-4 rounded-xl text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200 block';
        feedback.innerHTML = `<strong>Enquiry Prepared!</strong> Please choose your preferred channel below to send your details directly to our trade desk.`;
        if (fallbackBox) fallbackBox.classList.remove('hidden');
        return;
      }

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(data)
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Enquiry';

        if (response.ok) {
          form.reset();
          feedback.className = 'p-4 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-900 border border-emerald-200 block';
          feedback.textContent = 'Thank you! Your trade enquiry has been submitted. Our team will contact you shortly.';
          if (fallbackBox) fallbackBox.classList.add('hidden');
        } else {
          throw new Error('Network response not ok');
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Enquiry';
        feedback.className = 'p-4 rounded-xl text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200 block';
        feedback.innerHTML = `<strong>Online submission unavailable.</strong> Please send your prepared enquiry directly via WhatsApp or Email below:`;
        if (fallbackBox) fallbackBox.classList.remove('hidden');
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContact);
} else {
  initContact();
}
