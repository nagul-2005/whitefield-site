/**
 * AI Content Human Review Controller
 * Whitefield Trading Co. L.L.C.
 */

import { escapeHtml } from './layout.js';

class ReviewApp {
  constructor() {
    this.aiContent = {};
    this.products = [];
    this.approvedMap = {};
    this.currentFilter = 'all';
    this.searchQuery = '';

    this.container = document.getElementById('review-cards-container');
    this.statTotal = document.getElementById('stat-total-ai');
    this.statApproved = document.getElementById('stat-approved-count');
    this.statPending = document.getElementById('stat-pending-count');
    this.statFlagged = document.getElementById('stat-flagged-count');
    this.searchInput = document.getElementById('review-search-input');
    this.approveAllBtn = document.getElementById('approve-all-clean-btn');
    this.exportJsonBtn = document.getElementById('export-json-btn');
  }

  async init() {
    this.loadApprovalsFromStorage();

    try {
      const [aiRes, prodRes] = await Promise.all([
        fetch('data/ai_content.json'),
        fetch('data/products.json')
      ]);

      if (!aiRes.ok) throw new Error('Could not load data/ai_content.json');

      this.aiContent = await aiRes.json();
      this.products = prodRes.ok ? await prodRes.json() : [];

      this.bindEvents();
      this.updateStats();
      this.render();
    } catch (err) {
      console.error('Failed to initialize review desk:', err);
      if (this.container) {
        this.container.innerHTML = `
          <div class="card text-center" style="padding: var(--space-xl);">
            <h3>No AI Content Found</h3>
            <p class="text-muted">Generate AI profiles first using <code>python scripts/generate_content.py --pilot</code>.</p>
          </div>
        `;
      }
    }
  }

  loadApprovalsFromStorage() {
    try {
      this.approvedMap = JSON.parse(localStorage.getItem('approved_ai_skus') || '{}');
    } catch (e) {
      this.approvedMap = {};
    }
  }

  saveApprovalsToStorage() {
    try {
      localStorage.setItem('approved_ai_skus', JSON.stringify(this.approvedMap));
    } catch (e) {
      console.error('Storage error:', e);
    }
  }

  isItemApproved(sku, item) {
    if (this.approvedMap[sku] !== undefined) {
      return this.approvedMap[sku] === true;
    }
    // Default to approved if validation passed cleanly in pilot
    return item.validation?.status === 'approved' || item.validation?.valid === true;
  }

  updateStats() {
    const skus = Object.keys(this.aiContent);
    let approved = 0;
    let pending = 0;
    let flagged = 0;

    skus.forEach(sku => {
      const item = this.aiContent[sku];
      const isAppr = this.isItemApproved(sku, item);
      if (isAppr) approved++;
      else pending++;

      if (item.validation && !item.validation.valid) {
        flagged++;
      }
    });

    if (this.statTotal) this.statTotal.textContent = `${skus.length}`;
    if (this.statApproved) this.statApproved.textContent = `${approved}`;
    if (this.statPending) this.statPending.textContent = `${pending}`;
    if (this.statFlagged) this.statFlagged.textContent = `${flagged}`;
  }

  bindEvents() {
    // Filter status buttons
    document.querySelectorAll('.filter-status-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-status-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.currentFilter = e.currentTarget.dataset.filter;
        this.render();
      });
    });

    // Search filter
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    // Bulk approve all clean
    if (this.approveAllBtn) {
      this.approveAllBtn.addEventListener('click', () => {
        let count = 0;
        Object.entries(this.aiContent).forEach(([sku, item]) => {
          if (item.validation?.valid) {
            this.approvedMap[sku] = true;
            count++;
          }
        });
        this.saveApprovalsToStorage();
        this.updateStats();
        this.render();
        alert(`Approved ${count} clean products for live display on product pages!`);
      });
    }

    // Export approved JSON
    if (this.exportJsonBtn) {
      this.exportJsonBtn.addEventListener('click', () => {
        const exported = JSON.parse(JSON.stringify(this.aiContent));
        Object.keys(exported).forEach(sku => {
          const isAppr = this.isItemApproved(sku, exported[sku]);
          exported[sku].validation.status = isAppr ? 'approved' : 'pending';
        });

        const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ai_content_approved.json';
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    // Delegate toggle button clicks
    if (this.container) {
      this.container.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.toggle-approval-btn');
        if (toggleBtn) {
          const sku = toggleBtn.dataset.sku;
          const currentStatus = this.isItemApproved(sku, this.aiContent[sku]);
          this.approvedMap[sku] = !currentStatus;
          this.saveApprovalsToStorage();
          this.updateStats();
          this.render();
        }
      });
    }
  }

  render() {
    if (!this.container) return;

    const skus = Object.keys(this.aiContent);

    // Apply filtering
    const filteredSkus = skus.filter(sku => {
      const item = this.aiContent[sku];
      const isAppr = this.isItemApproved(sku, item);
      const isFlagged = item.validation && !item.validation.valid;

      // Status filter
      if (this.currentFilter === 'approved' && !isAppr) return false;
      if (this.currentFilter === 'pending' && isAppr) return false;
      if (this.currentFilter === 'flagged' && !isFlagged) return false;

      // Search query filter
      if (this.searchQuery) {
        const searchCorpus = `
          ${sku} 
          ${item.source?.brand || ''} 
          ${item.source?.name || ''} 
          ${item.output?.seo_title || ''}
        `.toLowerCase();
        if (!searchCorpus.includes(this.searchQuery)) return false;
      }

      return true;
    });

    if (filteredSkus.length === 0) {
      this.container.innerHTML = `
        <div class="card text-center" style="padding: var(--space-xl);">
          <p class="text-muted" style="margin: 0;">No generated products match the selected filter criteria.</p>
        </div>
      `;
      return;
    }

    const cardsHtml = filteredSkus.map(sku => {
      const item = this.aiContent[sku];
      const out = item.output || {};
      const isApproved = this.isItemApproved(sku, item);
      const isValid = item.validation?.valid === true;
      const flags = item.validation?.flags || [];

      const statusBadge = isApproved
        ? `<span class="badge badge-green" style="background:#E8F5E9; color:#2E7D32;">✓ Approved for Live</span>`
        : `<span class="badge badge-gold">Pending Approval</span>`;

      const validationBadge = isValid
        ? `<span class="text-xs" style="color:#2E7D32; font-weight:600;">✓ Number Guard & Grounding Verified (0 flags)</span>`
        : `<span class="text-xs" style="color:#C62828; font-weight:600;">⚠ Flagged: ${flags.join(', ')}</span>`;

      const featuresHtml = (out.features || []).map(f => `
        <li style="font-size: var(--text-sm); line-height: 1.45;">${escapeHtml(f)}</li>
      `).join('');

      const tagsHtml = (out.tags || []).map(t => `
        <span class="badge badge-outline" style="font-size:0.75rem;">#${escapeHtml(t)}</span>
      `).join('');

      return `
        <div class="card review-card" style="padding: var(--space-lg); border-inline-start: 4px solid ${isApproved ? '#4CAF50' : '#E0A950'};">
          
          <!-- Card Header -->
          <div class="flex items-center justify-between" style="flex-wrap: wrap; gap: var(--space-xs); margin-block-end: var(--space-sm);">
            <div>
              <span class="badge badge-gold" style="font-family: var(--font-mono);">${escapeHtml(sku)}</span>
              <span class="text-xs text-muted" style="margin-inline-start: var(--space-2xs); font-weight: 700; text-transform: uppercase;">
                ${escapeHtml(item.source?.brand || '')} &bull; ${escapeHtml(item.source?.category || '')}
              </span>
            </div>
            <div>
              ${statusBadge}
            </div>
          </div>

          <!-- Product Name -->
          <h3 style="font-size: var(--text-base); color: var(--green-darkest); margin-block-end: var(--space-xs);">
            ${escapeHtml(item.source?.name || '')}
          </h3>

          <div style="margin-block-end: var(--space-md);">
            ${validationBadge}
          </div>

          <!-- Content Details Grid -->
          <div class="grid grid-2 gap-md" style="background: var(--surface-subtle); padding: var(--space-md); border-radius: var(--radius-sm); margin-block-end: var(--space-md);">
            
            <!-- Left: SEO Title & Description -->
            <div>
              <div style="margin-block-end: var(--space-sm);">
                <div class="flex items-center justify-between" style="margin-block-end: 2px;">
                  <strong class="text-xs" style="color: var(--green);">Generated SEO Title:</strong>
                  <span class="text-xs text-muted font-mono">${(out.seo_title || '').length}/60 chars</span>
                </div>
                <div style="font-size: var(--text-sm); font-weight: 600;">
                  ${escapeHtml(out.seo_title || '')}
                </div>
              </div>

              <div>
                <strong class="text-xs" style="color: var(--green); display: block; margin-block-end: 2px;">Grounded Description:</strong>
                <p class="text-muted" style="font-size: var(--text-xs); line-height: var(--leading-normal); margin: 0;">
                  ${escapeHtml(out.description || '')}
                </p>
              </div>
            </div>

            <!-- Right: 4-6 Key Features & 5 Tags -->
            <div>
              <strong class="text-xs" style="color: var(--green); display: block; margin-block-end: 4px;">Key Features (${(out.features || []).length}):</strong>
              <ul style="padding-inline-start: 1.2rem; margin: 0; margin-block-end: var(--space-sm);">
                ${featuresHtml}
              </ul>

              <div class="flex items-center gap-2xs flex-wrap">
                ${tagsHtml}
              </div>
            </div>

          </div>

          <!-- Action Bar -->
          <div class="flex items-center justify-between" style="flex-wrap: wrap; gap: var(--space-sm);">
            <div class="flex gap-xs">
              <button 
                type="button" 
                class="btn ${isApproved ? 'btn-outline' : 'btn-primary'} btn-sm toggle-approval-btn" 
                data-sku="${escapeHtml(sku)}"
              >
                ${isApproved ? 'Mark as Pending' : '✓ Approve for Live Site'}
              </button>
            </div>

            <a href="product.html?sku=${encodeURIComponent(sku)}" target="_blank" class="text-xs text-gold" style="font-weight: 600;">
              Preview on Live Product Page &UpperRightArrow;
            </a>
          </div>

        </div>
      `;
    }).join('');

    this.container.innerHTML = cardsHtml;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new ReviewApp();
  app.init();
});
