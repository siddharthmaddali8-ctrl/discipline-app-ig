/**
 * Mutthi Police — Physique Vault Controller
 * Private local photo storage via IndexedDB, Before/After slider, and timeline gallery.
 * 100% offline — no cloud, no server, no upload.
 */

import { storage } from './storage.js';

const PHOTO_DB_NAME = 'MutthiPolicePhysiqueDB';
const PHOTO_DB_VERSION = 1;
const PHOTO_STORE = 'physiquePhotos';

export class PhysiqueController {
  constructor(app) {
    this.app = app;
    this.db = null;
    this.photos = [];
    this.beforePhotoId = null;
    this.afterPhotoId = null;
    this.sliderDragging = false;

    this.initDB().then(() => {
      this.initElements();
      this.bindEvents();
      this.render();
    });
  }

  // --- IndexedDB Setup ---
  initDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(PHOTO_DB_NAME, PHOTO_DB_VERSION);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          const store = db.createObjectStore(PHOTO_STORE, { keyPath: 'id', autoIncrement: true });
          store.createIndex('date', 'date', { unique: false });
        }
      };

      req.onsuccess = (e) => {
        this.db = e.target.result;
        resolve();
      };

      req.onerror = (e) => {
        console.warn('PhysiqueDB open failed:', e.target.error);
        reject(e.target.error);
      };
    });
  }

  savePhoto(photoData) {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('DB not initialized');
      const tx = this.db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.add(photoData);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  getAllPhotos() {
    return new Promise((resolve, reject) => {
      if (!this.db) return resolve([]);
      const tx = this.db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  deletePhoto(id) {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('DB not initialized');
      const tx = this.db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // --- UI Init ---
  initElements() {
    this.container = document.getElementById('view-physique');
    this.galleryEl = document.getElementById('physique-gallery-grid');
    this.uploadInput = document.getElementById('physique-upload-input');
    this.uploadWeightInput = document.getElementById('physique-upload-weight');
    this.uploadNoteInput = document.getElementById('physique-upload-note');
    this.uploadAngleSelect = document.getElementById('physique-upload-angle');
    this.btnUpload = document.getElementById('btn-physique-upload');
    this.uploadPreviewEl = document.getElementById('physique-upload-preview');
    this.emptyStateEl = document.getElementById('physique-empty-state');

    // Before/After Slider
    this.sliderSection = document.getElementById('physique-comparison-section');
    this.beforeImg = document.getElementById('compare-before-img');
    this.afterImg = document.getElementById('compare-after-img');
    this.sliderDivider = document.getElementById('compare-slider-divider');
    this.sliderHandle = document.getElementById('compare-slider-handle');
    this.beforeSelect = document.getElementById('compare-before-select');
    this.afterSelect = document.getElementById('compare-after-select');
    this.comparisonWrap = document.getElementById('compare-wrap');

    this.statsPhotoCount = document.getElementById('physique-stat-photos');
    this.statsLatestWeight = document.getElementById('physique-stat-weight');
    this.statsFirstWeight = document.getElementById('physique-stat-first-weight');
    this.statsWeightDelta = document.getElementById('physique-stat-delta');
  }

  bindEvents() {
    // Photo upload file picker
    if (this.uploadInput) {
      this.uploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (this.uploadPreviewEl) {
            this.uploadPreviewEl.src = ev.target.result;
            this.uploadPreviewEl.style.display = 'block';
          }
          this._pendingPhotoData = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    // Upload save button
    if (this.btnUpload) {
      this.btnUpload.addEventListener('click', async () => {
        if (!this._pendingPhotoData) {
          this.app.showToast('Please select a photo first.', 'error');
          return;
        }

        const weight = parseFloat(this.uploadWeightInput?.value) || null;
        const note = (this.uploadNoteInput?.value || '').trim();
        const angle = this.uploadAngleSelect?.value || 'front';

        const photoRecord = {
          date: storage.getTodayKey(),
          timestamp: Date.now(),
          angle,
          weight,
          note,
          dataUrl: this._pendingPhotoData,
        };

        try {
          await this.savePhoto(photoRecord);
          this.app.playAudio('check');
          this.app.showToast('✅ Physique check-in saved securely to local vault.', 'success');
          this._pendingPhotoData = null;
          if (this.uploadPreviewEl) {
            this.uploadPreviewEl.style.display = 'none';
            this.uploadPreviewEl.src = '';
          }
          if (this.uploadInput) this.uploadInput.value = '';
          if (this.uploadWeightInput) this.uploadWeightInput.value = '';
          if (this.uploadNoteInput) this.uploadNoteInput.value = '';
          await this.render();
        } catch (err) {
          this.app.showToast('Failed to save photo: ' + err, 'error');
        }
      });
    }

    // Before/After select changes
    if (this.beforeSelect) {
      this.beforeSelect.addEventListener('change', (e) => {
        const selected = this.photos.find((p) => String(p.id) === e.target.value);
        if (selected && this.beforeImg) {
          this.beforeImg.src = selected.dataUrl;
          this.beforeImg.style.display = 'block';
        }
      });
    }

    if (this.afterSelect) {
      this.afterSelect.addEventListener('change', (e) => {
        const selected = this.photos.find((p) => String(p.id) === e.target.value);
        if (selected && this.afterImg) {
          this.afterImg.src = selected.dataUrl;
          this.afterImg.style.display = 'block';
        }
      });
    }

    // Before/After slider drag
    this.initSliderEvents();
  }

  initSliderEvents() {
    if (!this.comparisonWrap || !this.sliderHandle) return;

    const onMove = (clientX) => {
      if (!this.sliderDragging) return;
      const rect = this.comparisonWrap.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(2, Math.min(98, pct));

      if (this.sliderDivider) this.sliderDivider.style.left = `${pct}%`;
      if (this.sliderHandle) this.sliderHandle.style.left = `${pct}%`;
      if (this.beforeImg) {
        this.beforeImg.style.clipPath = `polygon(0 0, ${pct}% 0, ${pct}% 100%, 0 100%)`;
      }
    };

    this.sliderHandle.addEventListener('mousedown', () => { this.sliderDragging = true; });
    this.sliderHandle.addEventListener('touchstart', (e) => { this.sliderDragging = true; e.preventDefault(); }, { passive: false });

    document.addEventListener('mouseup', () => { this.sliderDragging = false; });
    document.addEventListener('touchend', () => { this.sliderDragging = false; });

    document.addEventListener('mousemove', (e) => onMove(e.clientX));
    document.addEventListener('touchmove', (e) => {
      if (this.sliderDragging) onMove(e.touches[0].clientX);
    });
  }

  async render() {
    try {
      this.photos = await this.getAllPhotos();
    } catch (e) {
      this.photos = [];
    }

    this.renderStats();
    this.renderGallery();
    this.renderComparisonSelects();
  }

  renderStats() {
    const count = this.photos.length;
    if (this.statsPhotoCount) this.statsPhotoCount.textContent = count;

    const withWeight = this.photos.filter((p) => p.weight);
    if (withWeight.length > 0) {
      const latest = withWeight[withWeight.length - 1];
      const first = withWeight[0];
      if (this.statsLatestWeight) this.statsLatestWeight.textContent = `${latest.weight} kg`;
      if (this.statsFirstWeight) this.statsFirstWeight.textContent = `${first.weight} kg`;
      if (this.statsWeightDelta) {
        const delta = latest.weight - first.weight;
        const sign = delta > 0 ? '+' : '';
        this.statsWeightDelta.textContent = `${sign}${delta.toFixed(1)} kg`;
        this.statsWeightDelta.style.color = delta <= 0 ? '#39d353' : '#f85149';
      }
    } else {
      if (this.statsLatestWeight) this.statsLatestWeight.textContent = '–';
      if (this.statsFirstWeight) this.statsFirstWeight.textContent = '–';
      if (this.statsWeightDelta) this.statsWeightDelta.textContent = '–';
    }
  }

  renderGallery() {
    if (!this.galleryEl) return;

    if (this.photos.length === 0) {
      this.galleryEl.innerHTML = `
        <div class="physique-empty-state" id="physique-empty-state">
          <div class="physique-empty-icon">📷</div>
          <h4>No check-ins yet</h4>
          <p>Upload your first physique photo to start tracking your visual body composition progress.</p>
        </div>
      `;
      return;
    }

    // Sort newest first
    const sorted = [...this.photos].reverse();

    this.galleryEl.innerHTML = sorted.map((photo) => `
      <div class="physique-photo-card" data-photo-id="${photo.id}">
        <div class="physique-photo-frame">
          <img src="${photo.dataUrl}" alt="Physique check-in ${photo.date}" class="physique-photo-img" loading="lazy" />
          <div class="physique-photo-overlay">
            <button type="button" class="btn-delete-photo" data-delete-photo="${photo.id}" title="Delete photo">&times;</button>
          </div>
        </div>
        <div class="physique-photo-meta">
          <div class="physique-meta-date">${photo.date}</div>
          <div class="physique-meta-row">
            <span class="physique-angle-pill">${this.angleLabel(photo.angle)}</span>
            ${photo.weight ? `<span class="physique-weight-pill">⚖️ ${photo.weight} kg</span>` : ''}
          </div>
          ${photo.note ? `<div class="physique-meta-note">${this.escapeHtml(photo.note)}</div>` : ''}
        </div>
      </div>
    `).join('');

    // Wire delete buttons
    this.galleryEl.querySelectorAll('[data-delete-photo]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const id = parseInt(e.currentTarget.dataset.deletePhoto, 10);
        try {
          await this.deletePhoto(id);
          this.app.playAudio('reset');
          this.app.showToast('Photo deleted from vault.', 'info');
          await this.render();
        } catch (err) {
          this.app.showToast('Error deleting photo.', 'error');
        }
      });
    });
  }

  renderComparisonSelects() {
    if (!this.beforeSelect || !this.afterSelect) return;

    if (this.photos.length === 0) {
      if (this.sliderSection) this.sliderSection.style.opacity = '0.4';
      return;
    }

    if (this.sliderSection) this.sliderSection.style.opacity = '1';

    const opts = this.photos.map((p) =>
      `<option value="${p.id}">${p.date} – ${this.angleLabel(p.angle)}${p.weight ? ` (${p.weight}kg)` : ''}</option>`
    ).join('');

    this.beforeSelect.innerHTML = opts;
    this.afterSelect.innerHTML = opts;

    // Default: before = oldest, after = newest
    if (this.photos.length >= 1) {
      this.beforeSelect.value = String(this.photos[0].id);
      this.afterSelect.value = String(this.photos[this.photos.length - 1].id);

      if (this.beforeImg) { this.beforeImg.src = this.photos[0].dataUrl; this.beforeImg.style.display = 'block'; }
      if (this.afterImg) { this.afterImg.src = this.photos[this.photos.length - 1].dataUrl; this.afterImg.style.display = 'block'; }

      // Reset clip
      if (this.beforeImg) this.beforeImg.style.clipPath = 'polygon(0 0, 50% 0, 50% 100%, 0 100%)';
      if (this.sliderDivider) this.sliderDivider.style.left = '50%';
      if (this.sliderHandle) this.sliderHandle.style.left = '50%';
    }
  }

  angleLabel(angle) {
    const labels = { front: '🔵 Front', side: '🟡 Side', back: '🔴 Back', other: '⚪ Other' };
    return labels[angle] || angle;
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
