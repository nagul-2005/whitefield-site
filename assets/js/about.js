/**
/**
 * About Page Dynamic Controller
 * Whitefield Trading Co. L.L.C.
 */

import { escapeHtml } from './layout.js';

class AboutApp {
  constructor() {
    this.brands = [];
  }

  async init() {
    try {
      const res = await fetch('data/brands.json');
      if (!res.ok) throw new Error('Failed to load brands.json');
      this.brands = await res.json();
      this.renderBrands();
    } catch (err) {
      console.error('About page initialization error:', err);
    }
  }

  renderBrands() {
    const container = document.getElementById('about-brands-grid');
    if (!container) return;

    const brandCountEl = document.getElementById('about-brands-count');
    if (brandCountEl) brandCountEl.textContent = `${this.brands.length}`;

    const html = this.brands.map(b => `
      <a href="products.html?brand=${encodeURIComponent(b.name)}" class="about-brand-card card card-interactive" title="View ${escapeHtml(b.name)} products (${b.count})">
        <span class="about-brand-name">${escapeHtml(b.name)}</span>
        <span class="badge badge-gold">${b.count} Products</span>
      </a>
    `).join('');

    container.innerHTML = html;
  }
}

if (typeof document !== 'undefined') {
  const startAbout = () => {
    const about = new AboutApp();
    about.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAbout);
  } else {
    startAbout();
  }
}
