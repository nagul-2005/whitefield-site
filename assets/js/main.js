/**
 * Main application client module
 * Whitefield Trading Co. L.L.C.
 */

import config, { WHATSAPP_NUMBER, EMAIL, ADDRESS, getWhatsAppUrl } from './config.js';
import { setupImageFallback } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation menu toggle
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.classList.toggle('open');
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Setup automatic image onerror fallbacks
  document.querySelectorAll('img[data-category]').forEach(img => {
    setupImageFallback(img, img.dataset.category);
  });

  // 3. Populate dynamic elements with config constants if present
  document.querySelectorAll('[data-config="email"]').forEach(el => {
    el.textContent = EMAIL;
    if (el.tagName === 'A') el.href = `mailto:${EMAIL}`;
  });

  document.querySelectorAll('[data-config="address"]').forEach(el => {
    el.textContent = ADDRESS;
  });

  document.querySelectorAll('[data-config="whatsapp-link"]').forEach(el => {
    if (el.tagName === 'A') el.href = getWhatsAppUrl();
  });

  // 3. Current year in footer
  const currentYearEl = document.getElementById('current-year');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }
});
