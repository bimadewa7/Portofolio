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
          <li class="flex items-baseline justify-between gap-4 border-b border-[#2B2933] py-3.5 ${isLast ? 'border-b-0 pb-0' : ''}">
            <div class="flex items-baseline gap-4 min-w-0">
              <span class="font-mono text-xs font-semibold text-[var(--accent)] shrink-0">A${id}</span>
              <span class="text-[#F2F0EB] font-medium truncate">${name}</span>
            </div>
            <span class="font-mono text-[11px] text-[#A8A6AE] shrink-0">CORE</span>
          </li>
        `;
      }).join('');
    }

    // 2. Expertise Page: 2x2 Architectural Ledger Grid
    const domainsContainer = document.querySelector('[data-cms-list="expertise.domains"]');
    if (domainsContainer && data.expertise && Array.isArray(data.expertise.domains)) {
      domainsContainer.innerHTML = data.expertise.domains.map((dom, i) => {
        const delay = (0.05 + i * 0.08).toFixed(2);
        const num = String(i + 1).padStart(2, '0');
        const surfaceClass = i % 2 === 1 ? 'bg-[var(--bg-plum)]' : 'bg-[#111114]';
        const skillsHtml = (dom.skills || []).map((s) => `
          <li class="flex items-start gap-2.5 text-[#F2F0EB]">
            <span class="mt-2 size-1.5 shrink-0 rounded-[1px] bg-[var(--accent)]"></span>
            <span>${escapeHtml(s)}</span>
          </li>
        `).join('');

        return `
          <div class="reveal is-visible" style="--delay: ${delay}s">
            <div class="comic-panel h-full rounded-[2px] ${surfaceClass} p-6 sm:p-7 flex flex-col justify-between card-hover-effect">
              <div>
                <div class="flex items-baseline justify-between border-b border-[#2B2933] pb-4">
                  <span class="font-arcade-score-lg text-xl sm:text-2xl text-[var(--accent)]">${num}</span>
                  <span class="font-mono text-[11px] uppercase tracking-widest text-[#A8A6AE]">Domain</span>
                </div>
                <h3 class="mt-5 font-display text-xl text-[#F2F0EB] font-bold">${escapeHtml(dom.title)}</h3>
                <p class="mt-2.5 text-sm leading-relaxed text-[#A8A6AE]">
                  ${escapeHtml(dom.description)}
                </p>
              </div>
              <ul class="mt-6 space-y-2.5 border-t border-[#2B2933] pt-5 text-sm">
                ${skillsHtml}
              </ul>
            </div>
          </div>
        `;
      }).join('');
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
            <span class="text-[#F2F0EB] font-medium">${name}</span>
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
        <div class="rounded-[2px] border border-[#2B2933] bg-[#070709] p-4">
          <p class="font-semibold text-[#F2F0EB]">${escapeHtml(cert.title)}</p>
          <p class="mt-1 text-sm text-[#A8A6AE]">${escapeHtml(cert.issuer)}</p>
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
            <span class="text-[#F2F0EB] font-medium">${name}</span>
            <span class="font-mono text-xs text-[#A8A6AE]">${level}</span>
          </div>
          <div class="eq-meter">
            <div class="eq-meter-fill" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
      }).join('');
    }

    // 6. Achievements Page: Tekken-Style Arcade Stage Select
    if (data.achievements && Array.isArray(data.achievements.items)) {
      const stageDefaults = [
        'images/photo-certificate.jpg',
        'images/valo.jpg',
        'images/photo-campus2.jpg',
        'images/photo-campus.jpg',
        'images/rc.jpg'
      ];
      const normalizedAchievements = data.achievements.items.map((item, idx) => ({
        ...item,
        image: normalizeImageUrl(item.image || stageDefaults[idx % stageDefaults.length])
      }));
      window.CMS_ACHIEVEMENTS = normalizedAchievements;

      if (typeof window.renderAchievementsStageSelect === 'function') {
        window.renderAchievementsStageSelect(normalizedAchievements);
      } else {
        const rosterContainer = document.querySelector('[data-cms-list="achievements.items"]');
        if (rosterContainer) {
          const randomTile = `
            <button type="button" class="tekken-tile is-random flex flex-col items-center justify-center p-2" data-stage-id="__random__" data-comic-pop="RANDOM!" aria-label="Select random stage">
              <span class="font-arcade-score text-2xl text-[#F59E0B]" style="text-shadow: 2px 2px 0 #070709;">?</span>
              <span class="mt-1 font-arcade-score text-[8px] uppercase text-[#FFFFFF]">RANDOM</span>
            </button>
          `;
          if (normalizedAchievements.length === 0) {
            rosterContainer.innerHTML = randomTile + `
              <div class="col-span-full rounded-[2px] border border-dashed border-[#5E5B66] bg-[#111114] p-6 text-center">
                <p class="font-display text-lg font-semibold text-[#F2F0EB]">No achievements recorded yet.</p>
                <p class="text-sm text-[#A8A6AE] mt-1">Add competition or training records from <a href="admin.html#achievements" class="underline text-[var(--accent)] hover:text-[#F2F0EB]">CMS Editor</a>.</p>
              </div>
            `;
          } else {
            rosterContainer.innerHTML = randomTile + normalizedAchievements.map((item, index) => {
              const stageCode = 'STG-' + String(index + 1).padStart(2, '0');
              const itemId = escapeHtml(item.id || 'item-' + index);
              const title = escapeHtml(item.title || 'Stage');
              const imgSrc = escapeHtml(item.image);
              return `
                <button type="button" role="option" aria-selected="${index === 0 ? 'true' : 'false'}" class="tekken-tile ${index === 0 ? 'is-selected' : ''}" data-stage-id="${itemId}" data-comic-pop="SELECT!">
                  <img src="${imgSrc}" alt="${title}" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(7,7,9,0.96) 0%, rgba(7,7,9,0.68) 55%, rgba(7,7,9,0.2) 100%);"></div>
                  <span class="stage-p1-cursor absolute top-1.5 right-1.5">P1</span>
                  <div class="relative z-10 flex h-full flex-col justify-between p-2">
                    <span class="font-arcade-score text-[9px] text-[var(--accent)]">${stageCode}</span>
                    <p class="font-display text-[11px] font-bold text-[#F2F0EB] leading-tight line-clamp-2">${title}</p>
                  </div>
                </button>
              `;
            }).join('');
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
                <div class="relative h-24 w-full overflow-hidden border-b border-[#2B2933]">
                  <img src="${src}" alt="${alt}" class="h-full w-full object-cover" loading="lazy" />
                  <span class="absolute top-1.5 left-1.5 rounded-[2px] bg-[#070709]/85 px-1.5 py-0.5 font-mono text-[10px] text-[#F2F0EB]">${frameNo}</span>
                </div>
                <p class="truncate px-2.5 py-1.5 font-mono text-[11px] text-[#F2F0EB]">${caption}</p>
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
      badge.className = 'fixed bottom-5 left-5 z-[9999] flex items-center gap-3 rounded-[2px] border border-[var(--accent)] bg-[#111114] px-4 py-2.5 text-xs text-[#F2F0EB]';
      document.body.appendChild(badge);
    }
    badge.innerHTML = `
      <span class="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">DRAFT</span>
      <a href="admin.html#achievements" class="rounded-[2px] border border-[#5E5B66] bg-[#17131D] px-2.5 py-1.5 text-[#F2F0EB] hover:border-[#F2F0EB] transition-colors font-medium">Edit in Admin</a>
      <button id="cmsClearDraftBtn" type="button" aria-label="Reset draft preview" class="min-w-[32px] min-h-[32px] text-[#A8A6AE] hover:text-[#F2F0EB] transition-colors">X</button>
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

    // 2. Split-LP Side & Theme Preset + Optional Custom Accent Override
    const isSideB = path.includes('gallery.html') || path.includes('contact.html');
    const side = isSideB ? 'b' : 'a';
    document.documentElement.setAttribute('data-side', side);

    const validPresets = ['split-duotone', 'crimson', 'violet', 'noir'];
    const preset = validPresets.includes(site.themePreset) ? site.themePreset : 'split-duotone';
    document.documentElement.setAttribute('data-theme', preset);

    const presetDefaults = {
      'split-duotone': isSideB ? '#B794F4' : '#F05252',
      crimson: '#F05252',
      violet: '#B794F4',
      noir: '#F2F0EB'
    };
    const isDefaultCrimsonCarryOver = preset === 'split-duotone' && isSideB && site.accentColor && site.accentColor.toUpperCase() === '#F05252';
    if (site.accentColor && site.accentColor.toUpperCase() !== presetDefaults[preset] && !isDefaultCrimsonCarryOver) {
      document.documentElement.style.setProperty('--accent', site.accentColor);
    } else {
      document.documentElement.style.removeProperty('--accent');
    }

    // 3. Comic FX Toggle (Scott Pilgrim visual effects)
    const comicFx = site.comicFxEnabled !== false;
    window.CMS_COMIC_FX = comicFx;
    document.documentElement.classList.toggle('comic-fx-off', !comicFx);

    // 4. Dynamic 8-Bit Split-LP Pixel Vinyl + Star SVG Favicon (matches Side A / Side B / Theme Preset)
    const faviconEl = document.querySelector('link[rel="icon"]');
    if (faviconEl) {
      let c1 = '#F05252';
      let c1Dark = '#B81D24';
      let c2 = '#B794F4';
      let c2Dark = '#6D28D9';
      if (preset === 'noir') {
        c1 = '#F2F0EB';
        c1Dark = '#5E5B66';
        c2 = '#A8A6AE';
        c2Dark = '#2B2933';
      } else if (preset === 'violet' || (preset === 'split-duotone' && isSideB)) {
        c1 = '#B794F4';
        c1Dark = '#6D28D9';
        c2 = '#F05252';
        c2Dark = '#B81D24';
      } else if (preset === 'crimson') {
        c2 = '#F05252';
        c2Dark = '#B81D24';
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges"><polygon points="4,0 28,0 28,4 32,4 32,28 28,28 28,32 4,32 4,28 0,28 0,4 4,4" fill="#070709"/><rect x="4" y="0" width="12" height="2" fill="${c1}"/><rect x="0" y="4" width="2" height="24" fill="${c1}"/><rect x="4" y="30" width="12" height="2" fill="${c1}"/><rect x="2" y="2" width="2" height="2" fill="${c1}"/><rect x="2" y="28" width="2" height="2" fill="${c1}"/><rect x="16" y="0" width="12" height="2" fill="${c2}"/><rect x="30" y="4" width="2" height="24" fill="${c2}"/><rect x="16" y="30" width="12" height="2" fill="${c2}"/><rect x="28" y="2" width="2" height="2" fill="${c2}"/><rect x="28" y="28" width="2" height="2" fill="${c2}"/><rect x="6" y="8" width="8" height="16" fill="${c1Dark}"/><rect x="4" y="11" width="2" height="10" fill="${c1}"/><rect x="8" y="6" width="6" height="2" fill="${c1}"/><rect x="8" y="24" width="6" height="2" fill="${c1Dark}"/><rect x="18" y="8" width="8" height="16" fill="${c2Dark}"/><rect x="26" y="11" width="2" height="10" fill="${c2}"/><rect x="18" y="6" width="6" height="2" fill="${c2Dark}"/><rect x="18" y="24" width="6" height="2" fill="${c2}"/><rect x="14" y="6" width="4" height="20" fill="#070709"/><rect x="15" y="5" width="2" height="22" fill="#F2F0EB"/><rect x="5" y="15" width="22" height="2" fill="#F2F0EB"/><rect x="13" y="11" width="6" height="10" fill="#F2F0EB"/><rect x="11" y="13" width="10" height="6" fill="#F2F0EB"/><rect x="15" y="15" width="2" height="2" fill="#070709"/></svg>`;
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
