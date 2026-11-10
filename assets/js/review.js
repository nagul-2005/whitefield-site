/**
 * AI Content Human Review Controller (Part 10)
 * Whitefield Trading Co. L.L.C.
 * 
 * Human-in-the-loop review desk for AI-generated catalog content.
 * Allows approving, rejecting, and inline editing of SEO titles,
 * descriptions, key features, and tags before publishing live.
 */

import { escapeHtml } from './layout.js';

class ReviewApp {
  constructor() {
    this.aiContent = {};
    this.productsMap = {};
    this.categories = [];
    
    // State maps stored in localStorage
    this.approvalStatus = {}; // sku -> 'approved' | 'rejected' | 'pending'
    this.customContent = {};  // sku -> edited output object
    this.editingSku = null;   // currently editing SKU

    // Filters
    this.currentStatusFilter = 'all';
    this.currentCategoryFilter = 'all';
    this.currentFlagFilter = 'all';
    this.searchQuery = '';
    this.focusedIndex = 0;

    // DOM References
    this.container = document.getElementById('review-cards-container');
    this.statApproved = document.getElementById('stat-approved-count');
    this.statPending = document.getElementById('stat-pending-count');
    this.statRejected = document.getElementById('stat-rejected-count');
    this.statFlagged = document.getElementById('stat-flagged-count');
    this.filteredCountEl = document.getElementById('filtered-items-count');

    this.searchInput = document.getElementById('review-search-input');
    this.categoryFilterSelect = document.getElementById('review-category-filter');
    this.flagFilterSelect = document.getElementById('review-flag-filter');

    this.approveAllCleanBtn = document.getElementById('approve-all-clean-btn');
    this.showFlaggedOnlyBtn = document.getElementById('show-flagged-only-btn');
    this.exportJsonBtn = document.getElementById('export-json-btn');
  }

  async init() {
    this.loadStateFromStorage();

    try {
      const [aiRes, prodRes] = await Promise.all([
        fetch('data/ai_content.json'),
        fetch('data/products.json')
      ]);

      if (!aiRes.ok) throw new Error('Could not load data/ai_content.json');

      this.aiContent = await aiRes.json();
      const rawProducts = prodRes.ok ? await prodRes.json() : [];
      
      // Index products by SKU
      rawProducts.forEach(p => {
        if (p && p.sku) {
          this.productsMap[p.sku.toUpperCase()] = p;
        }
      });

      // Extract unique categories for filter
      const catSet = new Set();
      Object.values(this.aiContent).forEach(item => {
        if (item.source?.category) catSet.add(item.source.category);
      });
      this.categories = Array.from(catSet).sort();
      this.populateCategoryFilter();

      // Initialize default statuses from validation if not already in localStorage
      Object.entries(this.aiContent).forEach(([sku, item]) => {
        const uSku = sku.toUpperCase();
        if (!this.approvalStatus[uSku]) {
          // If already marked approved in validation
          if (item.validation?.status === 'approved') {
            this.approvalStatus[uSku] = 'approved';
          } else {
            this.approvalStatus[uSku] = 'pending';
          }
        }
      });

      this.bindEvents();
      this.updateStats();
      this.render();
    } catch (err) {
      console.error('Failed to initialize review desk:', err);
      if (this.container) {
        this.container.innerHTML = `
          <div class="card text-center" style="padding: var(--space-xl);">
            <h3>No AI Content Found</h3>
            <p class="text-muted">Ensure <code>data/ai_content.json</code> exists.</p>
          </div>
        `;
      }
    }
  }

  loadStateFromStorage() {
    try {
      this.approvalStatus = JSON.parse(localStorage.getItem('approved_ai_skus') || '{}');
      this.customContent = JSON.parse(localStorage.getItem('custom_ai_content') || '{}');
    } catch (e) {
      this.approvalStatus = {};
      this.customContent = {};
    }
  }

  saveStateToStorage() {
    try {
      localStorage.setItem('approved_ai_skus', JSON.stringify(this.approvalStatus));
      localStorage.setItem('custom_ai_content', JSON.stringify(this.customContent));
    } catch (e) {
      console.error('Storage write error:', e);
    }
  }

  populateCategoryFilter() {
    if (!this.categoryFilterSelect) return;
    this.categoryFilterSelect.innerHTML = '<option value="all">All Categories</option>' +
      this.categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
  }

  getItemStatus(sku) {
    const uSku = sku.toUpperCase();
    return this.approvalStatus[uSku] || 'pending';
  }

  setItemStatus(sku, status) {
    const uSku = sku.toUpperCase();
    this.approvalStatus[uSku] = status;
    this.saveStateToStorage();
    this.updateStats();
    this.render();
  }

  getActiveOutput(sku, item) {
    const uSku = sku.toUpperCase();
    return this.customContent[uSku] || item.output || {};
  }

  updateStats() {
    const skus = Object.keys(this.aiContent);
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let flagged = 0;

    skus.forEach(sku => {
      const uSku = sku.toUpperCase();
      const status = this.approvalStatus[uSku] || 'pending';
      const item = this.aiContent[sku];

      if (status === 'approved') approved++;
      else if (status === 'rejected') rejected++;
      else pending++;

      if (item.validation && (!item.validation.valid || (item.validation.flags && item.validation.flags.length > 0))) {
        flagged++;
      }
    });

    if (this.statApproved) this.statApproved.textContent = String(approved);
    if (this.statPending) this.statPending.textContent = String(pending);
    if (this.statRejected) this.statRejected.textContent = String(rejected);
    if (this.statFlagged) this.statFlagged.textContent = String(flagged);
  }

  bindEvents() {
    // Status filter buttons
    document.querySelectorAll('.filter-status-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-status-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.currentStatusFilter = e.currentTarget.dataset.filter;
        this.render();
      });
    });

    // Category filter dropdown
    if (this.categoryFilterSelect) {
      this.categoryFilterSelect.addEventListener('change', (e) => {
        this.currentCategoryFilter = e.target.value;
        this.render();
      });
    }

    // Flag type filter dropdown
    if (this.flagFilterSelect) {
      this.flagFilterSelect.addEventListener('change', (e) => {
        this.currentFlagFilter = e.target.value;
        this.render();
      });
    }

    // Search input
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    // Bulk approve clean items
    if (this.approveAllCleanBtn) {
      this.approveAllCleanBtn.addEventListener('click', () => {
        let count = 0;
        Object.entries(this.aiContent).forEach(([sku, item]) => {
          const uSku = sku.toUpperCase();
          const hasFlags = item.validation?.flags && item.validation.flags.length > 0;
          if (item.validation?.valid && !hasFlags) {
            this.approvalStatus[uSku] = 'approved';
            count++;
          }
        });
        this.saveStateToStorage();
        this.updateStats();
        this.render();
        alert(`Successfully approved ${count} unflagged products for live publication!`);
      });
    }

    // Show flagged only toggle
    if (this.showFlaggedOnlyBtn) {
      this.showFlaggedOnlyBtn.addEventListener('click', () => {
        if (this.currentFlagFilter === 'flagged_only') {
          this.currentFlagFilter = 'all';
          this.showFlaggedOnlyBtn.classList.remove('active');
          if (this.flagFilterSelect) this.flagFilterSelect.value = 'all';
        } else {
          this.currentFlagFilter = 'flagged_only';
          this.showFlaggedOnlyBtn.classList.add('active');
        }
        this.render();
      });
    }

    // Export approved JSON
    if (this.exportJsonBtn) {
      this.exportJsonBtn.addEventListener('click', () => {
        this.exportApprovedJson();
      });
    }

    // Delegate actions on container (Approve, Reject, Edit, Save, Cancel)
    if (this.container) {
      this.container.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const action = btn.dataset.action;
        const sku = btn.dataset.sku;
        if (!action || !sku) return;

        if (action === 'approve') {
          this.setItemStatus(sku, 'approved');
        } else if (action === 'reject') {
          this.setItemStatus(sku, 'rejected');
        } else if (action === 'edit') {
          this.editingSku = sku;
          this.render();
        } else if (action === 'cancel-edit') {
          this.editingSku = null;
          this.render();
        } else if (action === 'save-edit') {
          this.saveInlineEdit(sku);
        }
      });

      // Live char counters in edit mode
      this.container.addEventListener('input', (e) => {
        if (e.target.classList.contains('edit-seo-title')) {
          const counter = e.target.closest('.edit-mode-box').querySelector('.seo-char-count');
          if (counter) {
            const len = e.target.value.length;
            counter.textContent = `${len}/60`;
            if (len > 60) {
              counter.classList.remove('valid');
              counter.classList.add('invalid');
            } else {
              counter.classList.remove('invalid');
              counter.classList.add('valid');
            }
          }
        }
      });
    }

    // Keyboard navigation: [A] Approve, [R] Reject, [E] Edit, Arrow keys / J / K
    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        if (e.key === 'Escape' && this.editingSku) {
          this.editingSku = null;
          this.render();
        }
        return;
      }

      const cards = Array.from(document.querySelectorAll('.review-card'));
      if (cards.length === 0) return;

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.focusedIndex = Math.min(this.focusedIndex + 1, cards.length - 1);
        cards[this.focusedIndex]?.focus();
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.focusedIndex = Math.max(this.focusedIndex - 1, 0);
        cards[this.focusedIndex]?.focus();
      } else if (e.key === 'a' || e.key === 'A') {
        const activeCard = document.activeElement?.closest('.review-card') || cards[this.focusedIndex];
        if (activeCard && activeCard.dataset.sku) {
          this.setItemStatus(activeCard.dataset.sku, 'approved');
        }
      } else if (e.key === 'r' || e.key === 'R') {
        const activeCard = document.activeElement?.closest('.review-card') || cards[this.focusedIndex];
        if (activeCard && activeCard.dataset.sku) {
          this.setItemStatus(activeCard.dataset.sku, 'rejected');
        }
      } else if (e.key === 'e' || e.key === 'E') {
        const activeCard = document.activeElement?.closest('.review-card') || cards[this.focusedIndex];
        if (activeCard && activeCard.dataset.sku) {
          this.editingSku = activeCard.dataset.sku;
          this.render();
        }
      }
    });
  }

  saveInlineEdit(sku) {
    const card = this.container.querySelector(`.review-card[data-sku="${sku}"]`);
    if (!card) return;

    const seoTitleInput = card.querySelector('.edit-seo-title');
    const descInput = card.querySelector('.edit-description');
    const featuresInput = card.querySelector('.edit-features');
    const tagsInput = card.querySelector('.edit-tags');

    if (!seoTitleInput || !descInput || !featuresInput || !tagsInput) return;

    const featuresList = featuresInput.value
      .split('\n')
      .map(f => f.trim().replace(/^[-*•]\s*/, ''))
      .filter(Boolean);

    const tagsList = tagsInput.value
      .split(',')
      .map(t => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    const updatedOutput = {
      seo_title: seoTitleInput.value.trim(),
      description: descInput.value.trim(),
      features: featuresList,
      tags: tagsList
    };

    const uSku = sku.toUpperCase();
    this.customContent[uSku] = updatedOutput;
    this.editingSku = null;
    this.saveStateToStorage();
    this.render();
  }

  exportApprovedJson() {
    const approvedOutput = {};
    let count = 0;

    Object.entries(this.aiContent).forEach(([sku, item]) => {
      const uSku = sku.toUpperCase();
      const status = this.getItemStatus(sku);

      if (status === 'approved') {
        const clone = JSON.parse(JSON.stringify(item));
        clone.validation = clone.validation || {};
        clone.validation.status = 'approved';
        if (this.customContent[uSku]) {
          clone.output = this.customContent[uSku];
        }
        approvedOutput[sku] = clone;
        count++;
      }
    });

    const blob = new Blob([JSON.stringify(approvedOutput, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai_content.approved.json';
    a.click();
    URL.revokeObjectURL(url);
    alert(`Exported ${count} approved products to ai_content.approved.json!`);
  }

  filterSkus() {
    const allSkus = Object.keys(this.aiContent);

    return allSkus.filter(sku => {
      const uSku = sku.toUpperCase();
      const item = this.aiContent[sku];
      const prod = this.productsMap[uSku] || {};
      const status = this.getItemStatus(sku);
      const flags = item.validation?.flags || [];
      const isClean = item.validation?.valid && flags.length === 0;

      // Status filter
      if (this.currentStatusFilter !== 'all' && status !== this.currentStatusFilter) {
        return false;
      }

      // Category filter
      if (this.currentCategoryFilter !== 'all' && item.source?.category !== this.currentCategoryFilter) {
        return false;
      }

      // Flag filter
      if (this.currentFlagFilter === 'flagged_only') {
        if (isClean) return false;
      } else if (this.currentFlagFilter === 'clean') {
        if (!isClean) return false;
      } else if (this.currentFlagFilter === 'unverified_spec') {
        if (!flags.some(f => f.includes('unverified_spec'))) return false;
      } else if (this.currentFlagFilter === 'unverified_risky_claim') {
        if (!flags.some(f => f.includes('risky_claim') || f.includes('unverified_claim'))) return false;
      } else if (this.currentFlagFilter === 'seo_title') {
        if (!flags.some(f => f.includes('seo_title'))) return false;
      } else if (this.currentFlagFilter === 'sentence') {
        if (!flags.some(f => f.includes('sentence'))) return false;
      }

      // Search query filter
      if (this.searchQuery) {
        const out = this.getActiveOutput(sku, item);
        const corpus = `
          ${sku} 
          ${item.source?.brand || ''} 
          ${item.source?.name || ''} 
          ${item.source?.model || ''}
          ${prod.ean || ''}
          ${out.seo_title || ''}
          ${out.description || ''}
          ${(out.tags || []).join(' ')}
        `.toLowerCase();

        if (!corpus.includes(this.searchQuery)) return false;
      }

      return true;
    });
  }

  render() {
    if (!this.container) return;

    const filteredSkus = this.filterSkus();

    if (this.filteredCountEl) {
      this.filteredCountEl.textContent = `Showing ${filteredSkus.length} of ${Object.keys(this.aiContent).length} products`;
    }

    if (filteredSkus.length === 0) {
      this.container.innerHTML = `
        <div class="card text-center" style="padding: var(--space-2xl);">
          <h3 style="margin-block-end: var(--space-xs);">No Products Found</h3>
          <p class="text-muted" style="margin: 0;">No catalog items match your active filter and search criteria.</p>
        </div>
      `;
      return;
    }

    const cardsHtml = filteredSkus.map((sku, index) => {
      const uSku = sku.toUpperCase();
      const item = this.aiContent[sku];
      const prod = this.productsMap[uSku] || {};
      const status = this.getItemStatus(sku);
      const isEditing = this.editingSku === sku;
      const out = this.getActiveOutput(sku, item);

      const flags = item.validation?.flags || [];
      const isValid = item.validation?.valid && flags.length === 0;

      // Status Badge
      let statusBadge = '';
      if (status === 'approved') {
        statusBadge = `<span class="badge badge-green" style="background:#E8F5E9; color:#2E7D32;">&check; Approved</span>`;
      } else if (status === 'rejected') {
        statusBadge = `<span class="badge" style="background:#FFEBEE; color:#C62828;">&cross; Rejected</span>`;
      } else {
        statusBadge = `<span class="badge badge-gold">Pending</span>`;
      }

      // Border Color based on status
      const borderColor = status === 'approved' ? '#4CAF50' : (status === 'rejected' ? '#EF5350' : '#E0A950');

      // Validation Flag Banner
      const validationBanner = isValid
        ? `<div class="flex items-center gap-xs" style="color:#2E7D32; font-size: var(--text-xs); font-weight:600; margin-block-end: var(--space-xs);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Clean: Number Guard &amp; Grounding Verified (0 flags)</span>
          </div>`
        : `<div class="flex items-center gap-xs" style="color:#C62828; font-size: var(--text-xs); font-weight:700; margin-block-end: var(--space-xs); background: #FFEBEE; padding: 4px 8px; border-radius: 4px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <span>Flagged: ${escapeHtml(flags.join(', '))}</span>
          </div>`;

      // Extracted Facts HTML
      const facts = item.facts || [];
      const factsHtml = facts.length > 0
        ? facts.map(f => `<div class="fact-tag">&bull; ${escapeHtml(f)}</div>`).join(' ')
        : '<span class="text-xs text-muted">No explicit spec tokens extracted from raw title.</span>';

      // Features List HTML
      const featuresHtml = (out.features || []).map(f => `
        <li style="font-size: var(--text-xs); line-height: 1.4; margin-block-end: 3px;">${escapeHtml(f)}</li>
      `).join('');

      // Tags HTML
      const tagsHtml = (out.tags || []).map(t => `
        <span class="badge badge-outline" style="font-size: 0.7rem; padding: 0.15rem 0.4rem;">#${escapeHtml(t)}</span>
      `).join(' ');

      // SEO Title character count indicator
      const titleLen = (out.seo_title || '').length;
      const titleCounterClass = titleLen <= 60 ? 'valid' : 'invalid';

      return `
        <article 
          class="card review-card ${index === this.focusedIndex ? 'keyboard-focused' : ''}" 
          data-sku="${escapeHtml(sku)}" 
          tabindex="0"
          style="padding: var(--space-md); border-inline-start: 5px solid ${borderColor};"
        >
          <!-- Card Header -->
          <div class="flex items-center justify-between" style="flex-wrap: wrap; gap: var(--space-xs); margin-block-end: var(--space-sm); border-block-end: 1px solid var(--border-light); padding-block-end: var(--space-xs);">
            <div class="flex items-center gap-xs flex-wrap">
              <span class="badge badge-gold font-mono" style="font-weight: 700;">${escapeHtml(sku)}</span>
              <span class="badge badge-outline">${escapeHtml(item.source?.brand || '')}</span>
              <span class="text-xs text-muted">${escapeHtml(item.source?.category || '')}</span>
              ${item.source?.variant ? `<span class="badge" style="background:var(--surface-subtle); font-size:0.7rem;">Variant: ${escapeHtml(item.source.variant)}</span>` : ''}
            </div>

            <div class="flex items-center gap-xs">
              ${statusBadge}
            </div>
          </div>

          <!-- Two-Column Layout: Left (Source & Facts) vs Right (Generated Content & Flags) -->
          <div class="review-grid-2col">
            
            <!-- Left Column: Source Data & Extracted Facts -->
            <div style="background: var(--surface-subtle); padding: var(--space-sm); border-radius: var(--radius-sm);">
              <span class="eyebrow" style="color: var(--green); margin-block-end: 2px;">Input Source Data</span>
              <h4 style="font-size: var(--text-sm); line-height: 1.3; margin-block: 2px var(--space-xs); color: var(--green-darkest);">
                ${escapeHtml(item.source?.name || '')}
              </h4>

              <div class="grid grid-2 gap-2xs text-xs text-muted" style="margin-block-end: var(--space-sm);">
                <div><strong>Model:</strong> ${escapeHtml(item.source?.model || '—')}</div>
                <div><strong>EAN:</strong> ${escapeHtml(prod.ean || '—')}</div>
              </div>

              <div style="border-block-start: 1px solid var(--border-light); padding-block-start: var(--space-xs);">
                <span class="text-xs" style="font-weight: 700; color: var(--green); display: block; margin-block-end: 4px;">
                  Extracted Facts First (${facts.length}):
                </span>
                <div class="flex flex-col gap-2xs">
                  ${factsHtml}
                </div>
              </div>
            </div>

            <!-- Right Column: Generated Content & Validation (or Inline Editor) -->
            <div>
              ${validationBanner}

              ${isEditing ? `
                <!-- Inline Editing Box -->
                <div class="edit-mode-box">
                  <div class="flex items-center justify-between" style="margin-block-end: var(--space-2xs);">
                    <strong class="text-xs" style="color: var(--green-dark);">Edit SEO Title (Max 60 chars):</strong>
                    <span class="char-counter seo-char-count ${titleCounterClass}">${titleLen}/60</span>
                  </div>
                  <input type="text" class="form-control form-control-sm edit-seo-title" value="${escapeHtml(out.seo_title || '')}" maxlength="100" style="margin-block-end: var(--space-xs);">

                  <strong class="text-xs" style="color: var(--green-dark); display: block; margin-block-end: 2px;">Edit Description (2-3 sentences):</strong>
                  <textarea class="form-control form-control-sm edit-description" rows="3" style="margin-block-end: var(--space-xs);">${escapeHtml(out.description || '')}</textarea>

                  <strong class="text-xs" style="color: var(--green-dark); display: block; margin-block-end: 2px;">Edit Key Features (1 feature per line):</strong>
                  <textarea class="form-control form-control-sm edit-features" rows="4" style="margin-block-end: var(--space-xs);">${escapeHtml((out.features || []).join('\n'))}</textarea>

                  <strong class="text-xs" style="color: var(--green-dark); display: block; margin-block-end: 2px;">Edit 5 Search Tags (comma separated):</strong>
                  <input type="text" class="form-control form-control-sm edit-tags" value="${escapeHtml((out.tags || []).join(', '))}" style="margin-block-end: var(--space-sm);">

                  <div class="flex gap-xs">
                    <button type="button" class="btn btn-primary btn-sm" data-action="save-edit" data-sku="${escapeHtml(sku)}">Save Changes</button>
                    <button type="button" class="btn btn-outline btn-sm" data-action="cancel-edit" data-sku="${escapeHtml(sku)}">Cancel</button>
                  </div>
                </div>
              ` : `
                <!-- Normal Display View -->
                <div style="margin-block-end: var(--space-xs);">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-mono" style="color: var(--green-dark); font-weight: 700;">SEO Title:</span>
                    <span class="char-counter ${titleCounterClass}">${titleLen}/60 chars</span>
                  </div>
                  <div style="font-size: var(--text-sm); font-weight: 600; line-height: 1.3; color: var(--green-darkest);">
                    ${escapeHtml(out.seo_title || '')}
                  </div>
                </div>

                <div style="margin-block-end: var(--space-xs);">
                  <span class="text-xs" style="color: var(--green-dark); font-weight: 700; display: block; margin-block-end: 2px;">Grounded Description:</span>
                  <p class="text-muted" style="font-size: var(--text-xs); line-height: 1.4; margin: 0;">
                    ${escapeHtml(out.description || '')}
                  </p>
                </div>

                <div style="margin-block-end: var(--space-xs);">
                  <span class="text-xs" style="color: var(--green-dark); font-weight: 700; display: block; margin-block-end: 2px;">Key Features (${(out.features || []).length}):</span>
                  <ul style="margin: 0; padding-inline-start: 1rem; color: var(--text-primary);">
                    ${featuresHtml}
                  </ul>
                </div>

                <div style="margin-block-end: var(--space-sm);">
                  <span class="text-xs text-muted" style="font-weight: 700; display: block; margin-block-end: 2px;">Search Tags (${(out.tags || []).length}):</span>
                  <div class="flex gap-2xs flex-wrap">
                    ${tagsHtml}
                  </div>
                </div>
              `}

            </div>

          </div>

          <!-- Bottom Action Toolbar -->
          <div class="flex items-center justify-between" style="flex-wrap: wrap; gap: var(--space-xs); margin-block-start: var(--space-sm); border-block-start: 1px solid var(--border-light); padding-block-start: var(--space-xs);">
            <div class="flex gap-xs">
              <button 
                type="button" 
                class="btn ${status === 'approved' ? 'btn-outline' : 'btn-primary'} btn-sm" 
                data-action="approve" 
                data-sku="${escapeHtml(sku)}"
                title="Approve this content for live publication"
              >
                ${status === 'approved' ? '&check; Approved' : 'Approve'}
              </button>

              <button 
                type="button" 
                class="btn ${status === 'rejected' ? 'btn-primary' : 'btn-outline'} btn-sm" 
                data-action="reject" 
                data-sku="${escapeHtml(sku)}"
                style="${status === 'rejected' ? 'background:#C62828; border-color:#C62828;' : 'color:#C62828;'}"
                title="Reject this content and use CSV fallback on live site"
              >
                ${status === 'rejected' ? '&cross; Rejected' : 'Reject'}
              </button>

              <button 
                type="button" 
                class="btn btn-outline btn-sm" 
                data-action="edit" 
                data-sku="${escapeHtml(sku)}"
                title="Inline edit SEO title, description, features, or tags"
              >
                ${isEditing ? 'Editing...' : 'Edit'}
              </button>
            </div>

            <a href="product.html?sku=${encodeURIComponent(sku)}" target="_blank" class="text-xs text-gold" style="font-weight: 600;">
              View Live Page &UpperRightArrow;
            </a>
          </div>

        </article>
      `;
    }).join('');

    this.container.innerHTML = cardsHtml;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new ReviewApp();
  app.init();
});
