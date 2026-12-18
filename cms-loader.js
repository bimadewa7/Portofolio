/**
 * Bima Arya Dewa: Static Portfolio CMS Client Loader
 * 
 * Automatically loads content from data/content.json (or localStorage draft),
 * binds text and attributes to elements matching data-cms attributes,
 * and dynamically renders list sections across all portfolio pages.
 */

(function () {
  'use strict';

  const DRAFT_KEY = 'cms_draft_content';
  const DATA_URL = 'data/content.json';

  // Helper to safely escape HTML entities before injecting into innerHTML
  function escapeHtml(value) {
    if (value === undefined || value === null) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Convert Google Drive share URLs into direct image URLs; keep local paths and data URLs intact
  function normalizeImageUrl(url) {
    if (!url || typeof url !== 'string') return url;
    const trimmed = url.trim();
    if (trimmed.startsWith('data:') || !trimmed.includes('drive.google.com')) return trimmed;
    const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    const fileId = (fileMatch && fileMatch[1]) || (idParamMatch && idParamMatch[1]);
    if (fileId) {
      return `https://lh3.googleusercontent.com/d/${fileId}=w1600`;
    }
    return trimmed;
  }

  // Helper to extract nested properties: getVal(obj, "profile.name")
  function getVal(obj, path) {
    if (!obj || !path) return undefined;
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
      if (current === null || current === undefined) return undefined;
      current = current[part];
    }
    return current;
  }

  // Load content (either from localStorage draft or fetch JSON)
  async function loadData() {
    let data = null;
    let isDraft = false;

    // Check for local storage draft
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        data = JSON.parse(draft);
        isDraft = true;
      }
    } catch (err) {
      console.warn('[CMS Loader] Error reading draft from localStorage:', err);
    }

    if (!data) {
      try {
        const res = await fetch(DATA_URL + '?t=' + Date.now());
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = await res.json();
      } catch (err) {
        console.warn('[CMS Loader] Failed to fetch data/content.json:', err);
        return null;
      }
    }

    return { data, isDraft };
  }

  // Bind single text, attributes, images, links
  function bindAttributes(data) {
    // 1. Text elements: data-cms="profile.name"
    document.querySelectorAll('[data-cms]').forEach((el) => {
      const path = el.getAttribute('data-cms');
      const val = getVal(data, path);
      if (val !== undefined && val !== null) {
        el.textContent = val;
      }
    });

    // 2. Counter elements: data-cms-counter="stats.semesters"
    document.querySelectorAll('[data-cms-counter]').forEach((el) => {
      const path = el.getAttribute('data-cms-counter');
      const val = getVal(data, path);
      if (val !== undefined && val !== null) {
        el.setAttribute('data-target', val);
        el.textContent = val;
      }
    });

    // 3. Href links: data-cms-href="contact.phoneTel"
    document.querySelectorAll('[data-cms-href]').forEach((el) => {
      const path = el.getAttribute('data-cms-href');
      const val = getVal(data, path);
      if (val !== undefined && val !== null) {
        el.setAttribute('href', val);
      }
    });

    // 4. Image src: data-cms-src="profile.avatar"
    document.querySelectorAll('[data-cms-src]').forEach((el) => {
      const path = el.getAttribute('data-cms-src');
      const val = getVal(data, path);
      if (val !== undefined && val !== null) {
        el.setAttribute('src', normalizeImageUrl(val));
      }
    });

    // 5. Image alt: data-cms-alt="profile.name"
    document.querySelectorAll('[data-cms-alt]').forEach((el) => {
      const path = el.getAttribute('data-cms-alt');
      const val = getVal(data, path);
      if (val !== undefined && val !== null) {
        el.setAttribute('alt', val);
      }
    });
  }

  // Render dynamic list elements based on page
  function renderLists(data) {
    // 1. Bio Page: Coursework Tracklist
    const courseworkContainer = document.querySelector('[data-cms-list="education.coursework"]');
    if (courseworkContainer && data.education && Array.isArray(data.education.coursework)) {
      courseworkContainer.innerHTML = data.education.coursework.map((c, index) => {
        const id = escapeHtml(c.id || String(index + 1).padStart(2, '0'));
        const name = escapeHtml(c.name);
        const isLast = index === data.education.coursework.length - 1;
        return `
          <li class="flex items-baseline gap-4 border-b border-[#1F1C22] py-3.5 ${isLast ? 'border-b-0 pb-0' : ''}">
            <span class="font-mono text-xs font-semibold text-[var(--accent)] shrink-0">A${id}</span>
            <span class="text-[#CFC9C2] font-medium truncate">${name}</span>
          </li>
        `;
      }).join('');
    }

    // 2. Expertise Page: Ink-Bleed / Seal Unveil Domain Cards
    const domainsContainer = document.querySelector('[data-cms-list="expertise.domains"]');
    if (domainsContainer && data.expertise && Array.isArray(data.expertise.domains)) {
      window.CMS_EXPERTISE_DOMAINS = data.expertise.domains;
      if (typeof window.renderExpertiseScratchDeck === 'function') {
        window.renderExpertiseScratchDeck(data.expertise.domains);
      } else {
        domainsContainer.innerHTML = data.expertise.domains.map((dom, i) => {
          const num = String(i + 1).padStart(2, '0');
          const skills = Array.isArray(dom.skills) ? dom.skills : [];
          const skillsHtml = skills.map((s) => `
            <li class="flex items-start gap-2 text-[#CFC9C2]">
              <span class="mt-1.5 size-1 shrink-0 bg-[var(--accent)]"></span>
              <span>${escapeHtml(s)}</span>
            </li>
          `).join('');
          const glyphColor = (i + 1) % 2 === 1 ? 'text-[var(--accent)]' : 'text-[#CFC9C2]';

          return `
            <div class="veil-card has-scratch-canvas" tabindex="0" role="button" aria-pressed="false">
              <div class="veil-card-body">
                <div>
                  <div class="flex items-center justify-between border-b border-[#1F1C22] pb-2.5">
                    <span class="font-arcade-score text-[9px] text-[var(--accent)]">DOMAIN ${num}</span>
                    <span class="veil-state-tag font-mono text-[10px] uppercase tracking-widest text-[#8E8891]">SEALED</span>
                  </div>
                  <h3 class="mt-3.5 font-display text-lg font-bold text-[#CFC9C2] leading-snug">${escapeHtml(dom.title)}</h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-[#8E8891]">
                    ${escapeHtml(dom.description)}
                  </p>
                </div>
                <ul class="mt-4 space-y-1.5 border-t border-[#1F1C22] pt-3 text-xs sm:text-sm">
                  ${skillsHtml}
                </ul>
              </div>
              <div class="veil-curtain" aria-hidden="true">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E4DFD9]">DOMAIN ${num}</span>
                  <span class="text-xs ${glyphColor}">❖</span>
                </div>
                <div class="flex flex-col items-center justify-center text-center px-2 py-3">
                  <p class="font-display text-lg sm:text-xl font-bold text-[#E4DFD9] leading-snug">${escapeHtml(dom.title)}</p>
                  <span class="veil-seal-pill mt-3">✦ TAP TO UNVEIL</span>
                </div>
                <div class="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[#CFC9C2]">
                  <span>${skills.length} SKILLS</span>
                  <span>SEALED</span>
                </div>
              </div>
              <canvas class="veil-scratch-canvas" aria-hidden="true"></canvas>
            </div>
          `;
        }).join('');
      }
    }

    // 3. Expertise Page: Technical Proficiency (EQ Studio Meters)
    const techContainer = document.querySelector('[data-cms-list="expertise.technicalProficiency"]');
    if (techContainer && data.expertise && Array.isArray(data.expertise.technicalProficiency)) {
      techContainer.innerHTML = data.expertise.technicalProficiency.map((item) => {
        const name = escapeHtml(item.name);
        const percent = escapeHtml(item.percent);
        return `
        <div>
          <div class="mb-2 flex items-center justify-between text-sm">
            <span class="text-[#CFC9C2] font-medium">${name}</span>
            <span class="font-arcade-score text-xs sm:text-sm text-[var(--accent)]">${percent}%</span>
          </div>
          <div class="eq-meter">
            <div class="eq-meter-fill" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
      }).join('');
    }

    // 4. Expertise Page: Certifications
    const certsContainer = document.querySelector('[data-cms-list="expertise.certifications"]');
    if (certsContainer && data.expertise && Array.isArray(data.expertise.certifications)) {
      certsContainer.innerHTML = data.expertise.certifications.map((cert) => `
        <div class="rounded-[2px] border border-[#1F1C22] bg-[#040405] p-4">
          <p class="font-semibold text-[#CFC9C2]">${escapeHtml(cert.title)}</p>
          <p class="mt-1 text-sm text-[#8E8891]">${escapeHtml(cert.issuer)}</p>
          ${cert.score ? `<p class="mt-3 pixel-score-box is-hi-score inline-flex px-3 py-2 font-arcade-score text-[11px] sm:text-xs text-[var(--accent)]">${escapeHtml(cert.score)}</p>` : ''}
        </div>
      `).join('');
    }

    // 5. Expertise Page: Languages
    const langContainer = document.querySelector('[data-cms-list="expertise.languages"]');
    if (langContainer && data.expertise && Array.isArray(data.expertise.languages)) {
      langContainer.innerHTML = data.expertise.languages.map((l) => {
        const name = escapeHtml(l.name);
        const level = escapeHtml(l.level);
        const percent = escapeHtml(l.percent);
        return `
        <div>
          <div class="mb-2 flex items-baseline justify-between text-sm">
            <span class="text-[#CFC9C2] font-medium">${name}</span>
            <span class="font-mono text-xs text-[#8E8891]">${level}</span>
          </div>
          <div class="eq-meter">
            <div class="eq-meter-fill" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
      }).join('');
    }

    // 6. Achievements Page: Gothic Dossier Deck & Editorial Archive
    if (data.achievements && Array.isArray(data.achievements.items)) {
      window.CMS_ACHIEVEMENTS = data.achievements.items;

      if (typeof window.renderAchievementsStageSelect === 'function') {
        window.renderAchievementsStageSelect(data.achievements.items);
      } else {
        const handContainer = document.querySelector('[data-cms-list="achievements.items"]');
        if (handContainer) {
          if (data.achievements.items.length === 0) {
            handContainer.innerHTML = `
              <div class="w-full border border-dashed border-[#46404D] bg-[#0A0A0D] p-8 text-center">
                <p class="font-display text-lg font-semibold text-[#CFC9C2]">No achievements recorded yet.</p>
                <p class="text-sm text-[#8E8891] mt-1">Add competition or training records from <a href="admin.html#achievements" class="underline text-[var(--accent)] hover:text-[#CFC9C2]">CMS Editor</a>.</p>
              </div>
            `;
          } else {
            handContainer.innerHTML = `<div class="w-full space-y-3">` + data.achievements.items.map((item, index) => {
              const cardCode = String(index + 1).padStart(2, '0');
              const itemId = escapeHtml(item.id || 'item-' + index);
              const title = escapeHtml(item.title || 'Achievement Record');
              const category = escapeHtml(item.category || 'Competition');
              const badge = escapeHtml(item.badge || 'Recorded');
              return `
                <button type="button" class="dossier-list-row min-h-[44px] flex items-center justify-between gap-4 px-4 py-3.5 text-left" data-card-id="${itemId}">
                  <div class="flex items-center gap-3.5 min-w-0">
                    <div class="dossier-icon-stage size-11 shrink-0">
                      <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="#CFC9C2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                        <path d="M7 6H4.5a1.5 1.5 0 0 0 0 3H7" />
                        <path d="M17 6h2.5a1.5 1.5 0 0 1 0 3H17" />
                        <path d="M12 14v5M8.5 19h7" />
                        <polygon points="12,6.5 13.5,8 12,9.5 10.5,8" fill="#D94654" stroke="none" />
                      </svg>
                    </div>
                    <div class="min-w-0">
                      <p class="font-mono text-[10px] uppercase tracking-wider text-[#8E8891]">${cardCode} // ${category}</p>
                      <h2 class="font-display text-sm sm:text-base font-bold text-[#CFC9C2] leading-snug">${title}</h2>
                    </div>
                  </div>
                  <span class="shrink-0 border border-[var(--accent)] bg-[#040405] px-2.5 py-1 font-arcade-score text-[9px] text-[var(--accent)]">${badge}</span>
                </button>
              `;
            }).join('') + `</div>`;
          }
        }
      }
    }

    // 7. Gallery Page: Swipeable Album Stack + Looping 35mm Film Roll
    if (Array.isArray(data.gallery)) {
      const normalizedPhotos = data.gallery.map((photo) => ({
        ...photo,
        src: normalizeImageUrl(photo.src)
      }));
      window.photos = normalizedPhotos;
      if (typeof window.renderGalleryExperience === 'function') {
        window.renderGalleryExperience(normalizedPhotos);
      } else {
        const galleryContainer = document.querySelector('[data-cms-list="gallery.photos"]');
        if (galleryContainer) {
          const doubled = normalizedPhotos.concat(normalizedPhotos);
          galleryContainer.innerHTML = doubled.map((photo, idx) => {
            const origIdx = idx % normalizedPhotos.length;
            const frameNo = String(origIdx + 1).padStart(2, '0') + 'A';
            const src = escapeHtml(photo.src);
            const alt = escapeHtml(photo.alt || photo.caption || '');
            const caption = escapeHtml(photo.caption || photo.alt || 'Frame');
            return `
              <button type="button" class="film-frame ${origIdx === 0 ? 'is-active' : ''}" data-frame-index="${origIdx}">
                <div class="relative h-24 w-full overflow-hidden border-b border-[#1F1C22]">
                  <img src="${src}" alt="${alt}" class="h-full w-full object-cover" loading="lazy" />
                  <span class="absolute top-1.5 left-1.5 rounded-[2px] bg-[#040405]/85 px-1.5 py-0.5 font-mono text-[10px] text-[#CFC9C2]">${frameNo}</span>
                </div>
                <p class="truncate px-2.5 py-1.5 font-mono text-[11px] text-[#CFC9C2]">${caption}</p>
              </button>
            `;
          }).join('');
        }
      }
    }
  }

  // Toast notification in client page
  function showCmsToast(message, type = 'success') {
    let toast = document.getElementById('cms-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cms-toast';
      toast.className = 'fixed top-6 right-6 z-[10000] flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#141416]/95 px-4 py-3 shadow-2xl backdrop-blur-md text-xs font-medium text-white transition-all duration-300 transform -translate-y-2 opacity-0 pointer-events-none';
      document.body.appendChild(toast);
    }
    const dotColor = type === 'error' ? 'bg-red-400' : (type === 'amber' ? 'bg-amber-400' : 'bg-emerald-400');
    toast.innerHTML = `
      <span class="size-2 rounded-full ${dotColor}"></span>
      <span>${message}</span>
    `;
    toast.classList.remove('-translate-y-2', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
      toast.classList.add('-translate-y-2', 'opacity-0', 'pointer-events-none');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2800);
  }

  // Show floating draft badge if viewing draft
  function showDraftBadge() {
    let badge = document.getElementById('cms-draft-indicator');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'cms-draft-indicator';
      badge.className = 'fixed bottom-5 left-5 z-[9999] flex items-center gap-3 rounded-[2px] border border-[var(--accent)] bg-[#0A0A0D] px-4 py-2.5 text-xs text-[#CFC9C2]';
      document.body.appendChild(badge);
    }
    const p = window.location.pathname.toLowerCase();
    let adminHash = '#profile';
    if (p.includes('expertise')) adminHash = '#expertise';
    else if (p.includes('achievements')) adminHash = '#achievements';
    else if (p.includes('gallery')) adminHash = '#gallery';
    else if (p.includes('contact')) adminHash = '#contact';

    badge.innerHTML = `
      <span class="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">DRAFT</span>
      <a href="admin.html${adminHash}" class="rounded-[2px] border border-[#46404D] bg-[#110B0E] px-2.5 py-1.5 text-[#CFC9C2] hover:border-[#CFC9C2] transition-colors font-medium">Edit in Admin</a>
      <button id="cmsClearDraftBtn" type="button" aria-label="Reset draft preview" class="min-w-[32px] min-h-[32px] text-[#8E8891] hover:text-[#CFC9C2] transition-colors">X</button>
    `;

    document.getElementById('cmsClearDraftBtn')?.addEventListener('click', () => {
      if (confirm('Batalkan draft pratinjau dan kembali ke konten data/content.json asli?')) {
        localStorage.removeItem(DRAFT_KEY);
        location.reload();
      }
    });
  }

  function applySiteConfig(data) {
    if (!data) return;
    const profile = data.profile || {};
    const site = data.site || {};

    // 1. Dynamic Page <title>
    const name = profile.name || 'Portfolio';
    const role = profile.role || site.titleSuffix || 'Portfolio & CV';
    const path = window.location.pathname.toLowerCase();
    if (path.includes('expertise.html')) {
      document.title = `Skills & Expertise - ${name}`;
    } else if (path.includes('achievements.html')) {
      document.title = `Achievements & Experience - ${name}`;
    } else if (path.includes('gallery.html')) {
      document.title = `Gallery - ${name}`;
    } else if (path.includes('contact.html')) {
      document.title = `Contact - ${name}`;
    } else if (path.includes('index.html') || path.endsWith('/')) {
      document.title = name;
    } else {
      document.title = `${name} - ${role}`;
    }

    // 2. Unified Noir-Goth Theme Preset + Optional Custom Accent Override
    document.documentElement.setAttribute('data-side', 'a');

    const validPresets = ['split-duotone', 'crimson', 'violet', 'noir'];
    const preset = validPresets.includes(site.themePreset) ? site.themePreset : 'split-duotone';
    document.documentElement.setAttribute('data-theme', preset);

    const presetDefaults = {
      'split-duotone': '#D94654',
      crimson: '#D94654',
      violet: '#9E8FB2',
      noir: '#CFC9C2'
    };
    const accentUpper = site.accentColor ? site.accentColor.toUpperCase() : '';
    const isLegacyDefaultCrimson = accentUpper === '#F05252' || accentUpper === '#E83B4A';
    if (site.accentColor && accentUpper !== presetDefaults[preset] && !isLegacyDefaultCrimson) {
      document.documentElement.style.setProperty('--accent', site.accentColor);
    } else {
      document.documentElement.style.removeProperty('--accent');
    }

    // 3. Comic FX Toggle (Scott Pilgrim visual effects)
    const comicFx = site.comicFxEnabled !== false;
    window.CMS_COMIC_FX = comicFx;
    document.documentElement.classList.toggle('comic-fx-off', !comicFx);

    // 4. Dynamic Gothic Dv & Rose Crest SVG Favicon (unified across all pages)
    const faviconEl = document.querySelector('link[rel="icon"]');
    if (faviconEl) {
      let c1 = '#D94654';
      let c1Dark = '#5C0A12';
      let c2 = '#7A7382';
      if (preset === 'noir') {
        c1 = '#CFC9C2';
        c1Dark = '#26242B';
        c2 = '#8E8891';
      } else if (preset === 'violet') {
        c1 = '#9E8FB2';
        c1Dark = '#2E1D42';
        c2 = '#D94654';
      } else if (preset === 'crimson') {
        c2 = '#B91C2C';
      }
      const monoText = escapeHtml(String(profile.monogram || 'Dv').slice(0, 3));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="sealBorder" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" fill="#050408" stroke="url(#sealBorder)" stroke-width="2"/><rect x="4" y="4" width="24" height="24" fill="#12070A" stroke="${c1Dark}" stroke-opacity="0.55" stroke-width="1"/><circle cx="5.2" cy="26.8" r="2.7" fill="${c1Dark}" stroke="${c1}" stroke-width="0.9"/><circle cx="26.8" cy="5.2" r="2.3" fill="${c1Dark}" stroke="${c2}" stroke-width="0.9"/><circle cx="5.2" cy="26.8" r="0.9" fill="#E4DFD9"/><circle cx="26.8" cy="5.2" r="0.8" fill="#E4DFD9"/><text x="16" y="17" text-anchor="middle" dominant-baseline="central" fill="#E4DFD9" font-family="Georgia, 'Times New Roman', serif" font-size="14.5" font-weight="700" font-style="italic" letter-spacing="-0.6">${monoText}</text></svg>`;
      faviconEl.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg));
    }

    // 5. Watermark Controls (#ruanmeiWatermark)
    const wm = document.getElementById('ruanmeiWatermark');
    if (wm) {
      if (site.watermarkEnabled === false) {
        wm.style.display = 'none';
      } else {
        wm.style.display = '';
        const charsEl = wm.querySelector('.ruanmei-chars');
        const sealEl = wm.querySelector('.ruanmei-seal');
        if (charsEl) {
          charsEl.textContent = site.watermarkText !== undefined ? site.watermarkText : '阮梅';
          if (site.watermarkOpacity !== undefined && site.watermarkOpacity !== '') {
            charsEl.style.opacity = site.watermarkOpacity;
          }
        }
        if (sealEl) {
          const sealText = site.watermarkSeal !== undefined ? String(site.watermarkSeal).trim() : '梅';
          if (!sealText) {
            sealEl.style.display = 'none';
          } else {
            sealEl.style.display = '';
            sealEl.textContent = sealText;
          }
        }
      }
    }

    // 6. Music Widget Visibility (#musicBoxRoot)
    const musicRoot = document.getElementById('musicBoxRoot');
    if (musicRoot) {
      musicRoot.style.display = site.musicEnabled === false ? 'none' : '';
    }
  }

  function applyCMS(data) {
    if (!data) return;
    applySiteConfig(data);
    bindAttributes(data);
    renderLists(data);
  }

  // Main init function
  async function initCMS() {
    const result = await loadData();
    if (!result || !result.data) return;

    window.CMS_DATA = result.data;
    window.CMS_IS_DRAFT = result.isDraft;

    applyCMS(result.data);

    if (result.isDraft) {
      showDraftBadge();
    }

    // Expose utility functions
    window.CMS = {
      data: result.data,
      isDraft: result.isDraft,
      apply: function () {
        let data = window.CMS_DATA;
        try {
          const draft = localStorage.getItem(DRAFT_KEY);
          if (draft) {
            data = JSON.parse(draft);
            window.CMS_DATA = data;
            window.CMS_IS_DRAFT = true;
            this.isDraft = true;
          }
        } catch (err) {
          console.warn('[CMS Loader] Error reading draft from localStorage:', err);
        }
        if (data) {
          this.data = data;
          applyCMS(data);
        }
      },
      clearDraft: function () {
        localStorage.removeItem(DRAFT_KEY);
        location.reload();
      }
    };

    window.dispatchEvent(new CustomEvent('cms:loaded', { detail: result.data }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCMS);
  } else {
    initCMS();
  }
})();
