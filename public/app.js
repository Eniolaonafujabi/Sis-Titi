(function () {
  const STORAGE_KEY = 'sis_titilayo_keepsake_v1';

  const DEFAULT_STATE = {
    profile: {
      honoreeName: 'Sis. Titilayo Adeetoke Nzenwa (née Onafujabi)',
      subtitle: 'Celebration of Grace, Joy & Faithful Love',
      datesLabel: 'Forever Cherished in Our Hearts',
      familySignature: 'The Nzenwa & Onafujabi Families',
      thankYouSalutation: 'Dearly Beloved Family, Friends & Well-Wishers,',
      thankYouMessage:
        'From the depths of our grateful hearts, we thank you for standing with us, traveling near and far, praying, singing, giving, and honoring the precious life and burial of our beloved Sis. Titilayo Adeetoke Nzenwa (née Onafujabi).\n\nTrue to her name, Titilayo — "joy lasts forever" — and Adeetoke — "a crown worthy to be cherished" — she touched lives with gentle grace, quiet strength, and unwavering faith in God. Your presence, comforting words, generous support, and warm embrace turned our season of sorrow into a testimony of love and fellowship.\n\nMay the Almighty God, who sees every act of kindness, bless you abundantly, replenish you in every good thing, and grant you peace that surpasses all understanding.',
      portraitDataUrl: ''
    },
    blessingsCount: 42,
    memoryHearts: { joy: 18, faith: 24, hospitality: 15, legacy: 21 },
    candles: [
      {
        id: 'c-1',
        name: 'The Nzenwa Family',
        message: 'Forever grateful for everyone who came to honor our beloved Sis. Titi.',
        color: 'purple',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c-2',
        name: "Women's Fellowship",
        message: 'Your gentle voice and prayers will always echo in our sanctuary.',
        color: 'gold',
        createdAt: new Date().toISOString()
      },
      {
        id: 'c-3',
        name: 'Chidi & Bola',
        message: 'Rest peacefully in the bosom of the Lord, Aunty Titi.',
        color: 'white',
        createdAt: new Date().toISOString()
      }
    ],
    tributes: [
      {
        id: 't-1',
        author: 'Deaconess Mary O.',
        relationship: 'Church Family',
        message:
          "It was an honor to celebrate Sis. Titilayo's homegoing with the family. Her warmth welcomed everyone, and her faith never wavered. May the Lord comfort you all.",
        createdAt: new Date().toISOString()
      },
      {
        id: 't-2',
        author: 'Uncle Emeka & Family',
        relationship: 'Family',
        message:
          "Thank you for hosting us with such grace during the burial. Titilayo's legacy of unity and joy lives on in every one of us.",
        createdAt: new Date().toISOString()
      }
    ]
  };

  const VERSES = [
    {
      ref: '1 Thessalonians 5:18',
      text: '“In every thing give thanks: for this is the will of God in Christ Jesus concerning you.”'
    },
    {
      ref: '2 Timothy 4:7',
      text: '“I have fought a good fight, I have finished my course, I have kept the faith.”'
    },
    {
      ref: 'Psalm 116:15',
      text: '“Precious in the sight of the LORD is the death of his saints.”'
    }
  ];

  let state = structuredClone(DEFAULT_STATE);
  let activeCandleId = null;
  let activeTributeFilter = 'All';
  let keepsakeTheme = 'velvet';
  let pendingPortraitDataUrl = null;
  let serverAvailable = false;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showToast(msg) {
    const toast = $('#toast');
    toast.textContent = msg;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  function saveLocalBackup() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadLocalBackup() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  }

  async function initData() {
    try {
      const remote = await apiRequest('/api/state');
      state = { ...structuredClone(DEFAULT_STATE), ...remote };
      serverAvailable = true;
      saveLocalBackup();
    } catch {
      const local = loadLocalBackup();
      if (local) state = { ...structuredClone(DEFAULT_STATE), ...local };
      serverAvailable = false;
    }
    renderAll();
  }

  /* ================================
     AMBIENT PETAL / STARDUST CANVAS
  ================================ */
  function initAmbientCanvas() {
    const canvas = $('#ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.4,
      vx: -0.25 + Math.random() * 0.5,
      vy: 0.25 + Math.random() * 0.55,
      alpha: 0.18 + Math.random() * 0.45,
      gold: Math.random() > 0.65,
      sway: Math.random() * Math.PI * 2
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.sway += 0.015;
        p.x += p.vx + Math.sin(p.sway) * 0.28;
        p.y += p.vy;
        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(243, 229, 171, ${p.alpha})`
          : `rgba(216, 180, 254, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ================================
     ACT I: ENVELOPE REVEAL
  ================================ */
  function initEnvelope() {
    const stage = $('#envelope-stage');
    const card = $('#envelope-card');
    const sealBtn = $('#wax-seal-btn');
    const skipBtn = $('#skip-envelope-btn');
    const replayBtn = $('#replay-envelope-btn');
    const musicCheckbox = $('#open-with-music');

    document.body.classList.add('envelope-locked');

    function dismissStage() {
      stage.classList.add('is-leaving');
      document.body.classList.remove('envelope-locked');
      window.setTimeout(() => {
        stage.style.display = 'none';
      }, 850);
    }

    sealBtn.addEventListener('click', () => {
      if (card.classList.contains('is-opened')) return;
      card.classList.add('is-opened');
      spawnFloatingSymbols(sealBtn, ['✨', '💜', '🕊'], 8);
      if (musicCheckbox && musicCheckbox.checked && window.HymnPlayer) {
        window.HymnPlayer.start();
      }
      window.setTimeout(dismissStage, 1200);
    });

    skipBtn.addEventListener('click', () => {
      dismissStage();
    });

    replayBtn.addEventListener('click', () => {
      stage.style.display = 'grid';
      card.classList.remove('is-opened');
      requestAnimationFrame(() => {
        stage.classList.remove('is-leaving');
        document.body.classList.add('envelope-locked');
      });
    });
  }

  /* ================================
     HYMN PLAYER UI
  ================================ */
  function initHymnControls() {
    const toggleBtn = $('#hymn-toggle-btn');
    const select = $('#hymn-select');
    const pill = $('#hymn-pill');
    const icon = $('#hymn-icon');
    const statusText = $('#hymn-status-text');

    function syncHymnUI(hymnState) {
      if (hymnState.isPlaying) {
        pill.classList.add('is-playing');
        icon.textContent = '❚❚';
        statusText.textContent = 'Playing';
      } else {
        pill.classList.remove('is-playing');
        icon.textContent = '▶';
        statusText.textContent = 'Hymn';
      }
      select.value = hymnState.currentHymnKey;
    }

    if (window.HymnPlayer) {
      window.HymnPlayer.onStateChange = syncHymnUI;
      syncHymnUI(window.HymnPlayer.getState());
    }

    toggleBtn.addEventListener('click', () => {
      if (!window.HymnPlayer) return;
      window.HymnPlayer.toggle();
    });

    select.addEventListener('change', (e) => {
      if (!window.HymnPlayer) return;
      window.HymnPlayer.setHymn(e.target.value);
      if (!window.HymnPlayer.isPlaying) {
        window.HymnPlayer.start();
      }
    });
  }

  /* ================================
     PROFILE & THANK-YOU LETTER
  ================================ */
  function renderProfile() {
    const p = state.profile;
    $('#hero-name').textContent = p.honoreeName || DEFAULT_STATE.profile.honoreeName;
    $('.envelope-title').textContent = p.honoreeName || DEFAULT_STATE.profile.honoreeName;
    $('#hero-subtitle').textContent = p.subtitle || DEFAULT_STATE.profile.subtitle;
    $('#hero-dates').textContent = p.datesLabel || DEFAULT_STATE.profile.datesLabel;
    $('#letter-salutation').textContent = p.thankYouSalutation || DEFAULT_STATE.profile.thankYouSalutation;
    $('#family-signature-text').textContent = p.familySignature || DEFAULT_STATE.profile.familySignature;

    const paragraphsEl = $('#letter-paragraphs');
    paragraphsEl.innerHTML = '';
    const blocks = String(p.thankYouMessage || DEFAULT_STATE.profile.thankYouMessage)
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    blocks.forEach((txt) => {
      const para = document.createElement('p');
      para.textContent = txt;
      paragraphsEl.appendChild(para);
    });

    const img = $('#portrait-image');
    const crest = $('#portrait-crest');
    if (p.portraitDataUrl) {
      img.src = p.portraitDataUrl;
      img.classList.remove('hidden');
      crest.classList.add('hidden');
    } else {
      img.removeAttribute('src');
      img.classList.add('hidden');
      crest.classList.remove('hidden');
    }

    $('#blessings-count').textContent = String(state.blessingsCount || 0);
  }

  function initResponsiveNav() {
    const toggle = $('#nav-toggle');
    const nav = $('#nav-links');
    if (!toggle || !nav) return;

    const closeNav = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('is-open');
    };

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isExpanded));
      toggle.setAttribute('aria-label', isExpanded ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !isExpanded);
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', closeNav);
  }

  function initScriptureTabs() {
    const tabs = $$('.scripture-tab');
    const textEl = $('#scripture-text');
    const refEl = $('#scripture-ref');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.verse) || 0;
        const verse = VERSES[idx] || VERSES[0];
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        textEl.textContent = verse.text;
        refEl.textContent = `— ${verse.ref}`;
      });
    });
  }

  function spawnFloatingSymbols(anchorEl, symbols, count = 6) {
    const rect = anchorEl.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-amen';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 90}px`;
      el.style.top = `${rect.top + (Math.random() - 0.5) * 20}px`;
      el.style.animationDelay = `${i * 0.08}s`;
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 1900);
    }
  }

  function initBlessingButton() {
    const btn = $('#send-blessing-btn');
    btn.addEventListener('click', async () => {
      spawnFloatingSymbols(btn, ['💜', '🙏', '✨', '🕊'], 7);
      state.blessingsCount = (Number(state.blessingsCount) || 0) + 1;
      $('#blessings-count').textContent = String(state.blessingsCount);
      saveLocalBackup();
      if (serverAvailable) {
        try {
          const data = await apiRequest('/api/bless', { method: 'POST', body: '{}' });
          state.blessingsCount = data.blessingsCount;
          $('#blessings-count').textContent = String(state.blessingsCount);
        } catch {
          // Keep optimistic count
        }
      }
      showToast('Amen! Your blessing has been received with gratitude.');
    });
  }

  /* ================================
     ACT III: VIRTUAL CANDLES
  ================================ */
  function buildCandleSvg(colorKey) {
    const palettes = {
      purple: { bodyTop: '#c084fc', bodyBot: '#581c87', glow: 'rgba(192, 132, 252, 0.45)' },
      gold: { bodyTop: '#fef08a', bodyBot: '#b45309', glow: 'rgba(250, 204, 21, 0.45)' },
      white: { bodyTop: '#ffffff', bodyBot: '#d8b4fe', glow: 'rgba(243, 232, 255, 0.42)' }
    };
    const p = palettes[colorKey] || palettes.purple;
    const gid = `cg-${Math.random().toString(36).slice(2, 7)}`;

    return `
      <svg viewBox="0 0 66 96" class="candle-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${gid}-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${p.glow}" />
            <stop offset="100%" stop-color="transparent" />
          </radialGradient>
          <linearGradient id="${gid}-wax" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${p.bodyTop}" />
            <stop offset="100%" stop-color="${p.bodyBot}" />
          </linearGradient>
        </defs>
        <circle cx="33" cy="24" r="22" fill="url(#${gid}-glow)" />
        <g class="candle-flame">
          <path d="M33 7 C39 17, 41 24, 33 29 C25 24, 27 17, 33 7 Z" fill="#FDE047" />
          <path d="M33 13 C36 19, 37 24, 33 27 C29 24, 30 19, 33 13 Z" fill="#FFFBEB" />
        </g>
        <line x1="33" y1="28" x2="33" y2="35" stroke="#2e1065" stroke-width="1.6" />
        <rect x="20" y="35" width="26" height="48" rx="5" fill="url(#${gid}-wax)" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
        <ellipse cx="33" cy="35" rx="13" ry="3.4" fill="${p.bodyTop}" />
        <rect x="15" y="83" width="36" height="6" rx="3" fill="#D4AF37" opacity="0.85" />
      </svg>
    `;
  }

  function renderCandles() {
    const grid = $('#candles-grid');
    const totalEl = $('#candle-total-count');
    const spotlightMsg = $('#spotlight-msg');
    const spotlightAuthor = $('#spotlight-author');

    const candles = state.candles || [];
    totalEl.textContent = String(candles.length);
    grid.innerHTML = '';

    if (!activeCandleId && candles.length) {
      activeCandleId = candles[0].id;
    }

    candles.forEach((candle) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `candle-item${candle.id === activeCandleId ? ' active' : ''}`;
      btn.innerHTML = `
        ${buildCandleSvg(candle.color)}
        <span class="candle-author"></span>
        <span class="candle-snippet"></span>
      `;
      btn.querySelector('.candle-author').textContent = candle.name;
      btn.querySelector('.candle-snippet').textContent = candle.message;

      btn.addEventListener('click', () => {
        activeCandleId = candle.id;
        renderCandles();
      });

      grid.appendChild(btn);
    });

    const selected = candles.find((c) => c.id === activeCandleId) || candles[0];
    if (selected) {
      spotlightMsg.textContent = `“${selected.message}”`;
      spotlightAuthor.textContent = `Lit with love by ${selected.name}`;
    } else {
      spotlightMsg.textContent = 'Be the first to light a candle of remembrance.';
      spotlightAuthor.textContent = '';
    }
  }

  function initCandleForm() {
    const form = $('#candle-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = $('#candle-name');
      const msgInput = $('#candle-message');
      const colorInput = $('input[name="candleColor"]:checked');
      const name = nameInput.value.trim();
      const message = msgInput.value.trim();
      const color = colorInput ? colorInput.value : 'purple';
      if (!name || !message) return;

      let newCandle = {
        id: `c-${Date.now()}`,
        name,
        message,
        color,
        createdAt: new Date().toISOString()
      };

      if (serverAvailable) {
        try {
          const res = await apiRequest('/api/candles', {
            method: 'POST',
            body: JSON.stringify({ name, message, color })
          });
          newCandle = res.candle;
        } catch (err) {
          showToast(err.message);
          return;
        }
      }

      state.candles.unshift(newCandle);
      activeCandleId = newCandle.id;
      saveLocalBackup();
      renderCandles();
      form.reset();
      showToast('Your candle is now shining in the sanctuary.');
    });
  }

  /* ================================
     ACT IV-A: 3D MEMORY CARDS
  ================================ */
  function renderMemoryHearts() {
    const hearts = state.memoryHearts || {};
    $$('[data-heart-count]').forEach((el) => {
      const key = el.dataset.heartCount;
      el.textContent = String(hearts[key] || 0);
    });
  }

  function initMemoryCards() {
    $$('.flip-card').forEach((card) => {
      const toggleFlip = (e) => {
        if (e.target.closest('.cherish-btn')) return;
        const flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(flipped));
      };
      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip(e);
        }
      });
    });

    $$('.cherish-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const key = btn.dataset.heart;
        state.memoryHearts[key] = (Number(state.memoryHearts[key]) || 0) + 1;
        renderMemoryHearts();
        saveLocalBackup();
        spawnFloatingSymbols(btn, ['💜', '✨'], 4);
        if (serverAvailable) {
          try {
            const res = await apiRequest('/api/memories/heart', {
              method: 'POST',
              body: JSON.stringify({ key })
            });
            state.memoryHearts = res.memoryHearts;
            renderMemoryHearts();
          } catch {
            // Keep optimistic count
          }
        }
      });
    });
  }

  /* ================================
     ACT IV-B: GUESTBOOK TRIBUTES
  ================================ */
  function formatShortDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  }

  function renderTributes() {
    const list = $('#tributes-list');
    list.innerHTML = '';
    const items = (state.tributes || []).filter(
      (t) => activeTributeFilter === 'All' || t.relationship === activeTributeFilter
    );

    if (!items.length) {
      const empty = document.createElement('p');
      empty.style.color = '#5e4473';
      empty.textContent = 'No tributes in this category yet. Be the first to share a note.';
      list.appendChild(empty);
      return;
    }

    items.forEach((t) => {
      const card = document.createElement('article');
      card.className = 'tribute-card';
      card.innerHTML = `
        <span class="tribute-rel-tag"></span>
        <p class="tribute-msg"></p>
        <div class="tribute-meta">
          <span class="tribute-author"></span>
          <span class="tribute-date"></span>
        </div>
      `;
      card.querySelector('.tribute-rel-tag').textContent = t.relationship;
      card.querySelector('.tribute-msg').textContent = `“${t.message}”`;
      card.querySelector('.tribute-author').textContent = t.author;
      card.querySelector('.tribute-date').textContent = formatShortDate(t.createdAt);
      list.appendChild(card);
    });
  }

  function initGuestbook() {
    $$('#tribute-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        activeTributeFilter = pill.dataset.filter;
        $$('#tribute-filters .filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
        renderTributes();
      });
    });

    const form = $('#tribute-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const author = $('#tribute-author').value.trim();
      const relationship = $('#tribute-rel').value;
      const message = $('#tribute-message').value.trim();
      if (!author || !message) return;

      let newTribute = {
        id: `t-${Date.now()}`,
        author,
        relationship,
        message,
        createdAt: new Date().toISOString()
      };

      if (serverAvailable) {
        try {
          const res = await apiRequest('/api/tributes', {
            method: 'POST',
            body: JSON.stringify({ author, relationship, message })
          });
          newTribute = res.tribute;
        } catch (err) {
          showToast(err.message);
          return;
        }
      }

      state.tributes.unshift(newTribute);
      saveLocalBackup();
      activeTributeFilter = 'All';
      $$('#tribute-filters .filter-pill').forEach((p) =>
        p.classList.toggle('active', p.dataset.filter === 'All')
      );
      renderTributes();
      form.reset();
      showToast('Thank you! Your tribute has been added to the wall.');
    });
  }

  /* ================================
     ACT V: PERSONALIZED KEEPSAKE PNG GENERATOR
  ================================ */
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      ctx.fillText(line.trim(), x, currentY);
      currentY += lineHeight;
    }
    return currentY;
  }

  function renderKeepsakeCanvas() {
    const canvas = $('#keepsake-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const isVelvet = keepsakeTheme === 'velvet';

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isVelvet) {
      bg.addColorStop(0, '#4a1276');
      bg.addColorStop(0.55, '#2b0747');
      bg.addColorStop(1, '#160226');
    } else {
      bg.addColorStop(0, '#fcf8ff');
      bg.addColorStop(0.55, '#f2e5ff');
      bg.addColorStop(1, '#e6d0ff');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial halo
    const halo = ctx.createRadialGradient(W / 2, 260, 20, W / 2, 260, 320);
    halo.addColorStop(0, isVelvet ? 'rgba(212,175,55,0.22)' : 'rgba(107,33,168,0.12)');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Double gold border
    ctx.strokeStyle = isVelvet ? '#D4AF37' : '#8B5CF6';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = isVelvet ? 'rgba(243,229,171,0.45)' : 'rgba(212,175,55,0.75)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // Top Emblem Circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 175, 74, 0, Math.PI * 2);
    ctx.fillStyle = isVelvet ? '#380b59' : '#4c1d95';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    ctx.fillStyle = '#F3E5AB';
    ctx.textAlign = 'center';
    ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('T · A · N', W / 2, 186);
    ctx.restore();

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = isVelvet ? '#F3E5AB' : '#6B21A8';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('WITH DEEPEST GRATITUDE', W / 2, 305);

    // Honoree Name
    ctx.fillStyle = isVelvet ? '#FFFFFF' : '#251038';
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    let y = wrapCanvasText(
      ctx,
      state.profile.honoreeName || 'Sis. Titilayo Adeetoke Nzenwa (née Onafujabi)',
      W / 2,
      370,
      W - 140,
      52
    );

    ctx.fillStyle = isVelvet ? '#D8B4FE' : '#5E4473';
    ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(state.profile.subtitle || 'Celebration of Grace, Joy & Faithful Love', W / 2, y + 10);

    // Divider
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 110, y + 48);
    ctx.lineTo(W / 2 + 110, y + 48);
    ctx.stroke();

    // Personalized Guest Salutation
    const guestInput = $('#keepsake-guest-name');
    const guestName = guestInput ? guestInput.value.trim() : '';
    const addressedTo = guestName ? `Dear ${guestName},` : 'Dear Beloved Guest,';

    ctx.fillStyle = isVelvet ? '#F3E5AB' : '#581C87';
    ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(addressedTo, W / 2, y + 112);

    // Gratitude Body
    ctx.fillStyle = isVelvet ? '#F3E8FF' : '#321749';
    ctx.font = '400 23px "Plus Jakarta Sans", sans-serif';
    const bodyText =
      'Thank you sincerely for honoring us with your presence, prayers, love, and support at the burial and celebration of life of our dearly beloved Sis. Titilayo Adeetoke Nzenwa (née Onafujabi). May the Lord reward your kindness abundantly.';
    const afterBodyY = wrapCanvasText(ctx, bodyText, W / 2, y + 165, W - 180, 36);

    // Scripture
    ctx.fillStyle = isVelvet ? '#D4AF37' : '#6B21A8';
    ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
    wrapCanvasText(
      ctx,
      '“In every thing give thanks: for this is the will of God.” — 1 Thess 5:18',
      W / 2,
      Math.max(afterBodyY + 36, 880),
      W - 180,
      34
    );

    // Signature
    ctx.fillStyle = isVelvet ? '#FFFFFF' : '#251038';
    ctx.font = '700 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(state.profile.familySignature || 'The Nzenwa & Onafujabi Families', W / 2, 1020);
  }

  function initKeepsakeStudio() {
    const guestInput = $('#keepsake-guest-name');
    guestInput.addEventListener('input', renderKeepsakeCanvas);

    $$('.theme-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        keepsakeTheme = chip.dataset.cardTheme || 'velvet';
        $$('.theme-chip').forEach((c) => c.classList.toggle('active', c === chip));
        renderKeepsakeCanvas();
      });
    });

    $('#download-keepsake-btn').addEventListener('click', () => {
      renderKeepsakeCanvas();
      const canvas = $('#keepsake-canvas');
      const link = document.createElement('a');
      link.download = 'Thank-You-Sis-Titilayo-Adeetoke-Nzenwa-nee-Onafujabi.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Keepsake card downloaded!');
    });

    $('#share-whatsapp-btn').addEventListener('click', () => {
      const msg = `With heartfelt gratitude from the family of ${state.profile.honoreeName}. Thank you for honoring her burial with us. Visit our interactive purple keepsake & tribute page: ${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });

    $('#copy-link-btn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Tribute link copied to clipboard!');
      } catch {
        showToast('Copy the page URL from your browser bar to share.');
      }
    });
  }

  /* ================================
     CUSTOMIZE MODAL
  ================================ */
  function initCustomizeModal() {
    const modal = $('#customize-modal');
    const openBtn = $('#open-customize-btn');
    const closeBtn = $('#close-customize-btn');
    const cancelBtn = $('#cancel-customize-btn');
    const backdrop = $('#customize-backdrop');
    const form = $('#customize-form');
    const fileInput = $('#cust-portrait');
    const clearPortraitBtn = $('#clear-portrait-btn');

    function renderManageLists() {
      const tributesContainer = $('#manage-tributes-list');
      const candlesContainer = $('#manage-candles-list');
      if (!tributesContainer || !candlesContainer) return;

      tributesContainer.innerHTML = '';
      if (!state.tributes.length) {
        tributesContainer.innerHTML = '<p class="manage-help">No tribute notes posted yet.</p>';
      } else {
        state.tributes.forEach((t) => {
          const row = document.createElement('div');
          row.className = 'manage-item';
          row.innerHTML = `
            <div class="manage-item-info">
              <span class="manage-item-author"></span>
              <span class="manage-item-msg"></span>
            </div>
            <button type="button" class="remove-entry-btn">Remove</button>
          `;
          row.querySelector('.manage-item-author').textContent = `${t.author} (${t.relationship})`;
          row.querySelector('.manage-item-msg').textContent = t.message;
          row.querySelector('.remove-entry-btn').addEventListener('click', async () => {
            if (serverAvailable) {
              try {
                await apiRequest(`/api/tributes/${encodeURIComponent(t.id)}`, { method: 'DELETE' });
              } catch (err) {
                showToast(err.message);
                return;
              }
            }
            state.tributes = state.tributes.filter((item) => item.id !== t.id);
            saveLocalBackup();
            renderTributes();
            renderManageLists();
            showToast('Tribute note removed.');
          });
          tributesContainer.appendChild(row);
        });
      }

      candlesContainer.innerHTML = '';
      if (!state.candles.length) {
        candlesContainer.innerHTML = '<p class="manage-help">No lit candles yet.</p>';
      } else {
        state.candles.forEach((c) => {
          const row = document.createElement('div');
          row.className = 'manage-item';
          row.innerHTML = `
            <div class="manage-item-info">
              <span class="manage-item-author"></span>
              <span class="manage-item-msg"></span>
            </div>
            <button type="button" class="remove-entry-btn">Remove</button>
          `;
          row.querySelector('.manage-item-author').textContent = c.name;
          row.querySelector('.manage-item-msg').textContent = c.message;
          row.querySelector('.remove-entry-btn').addEventListener('click', async () => {
            if (serverAvailable) {
              try {
                await apiRequest(`/api/candles/${encodeURIComponent(c.id)}`, { method: 'DELETE' });
              } catch (err) {
                showToast(err.message);
                return;
              }
            }
            state.candles = state.candles.filter((item) => item.id !== c.id);
            if (activeCandleId === c.id) activeCandleId = null;
            saveLocalBackup();
            renderCandles();
            renderManageLists();
            showToast('Candle removed.');
          });
          candlesContainer.appendChild(row);
        });
      }
    }

    function openModal() {
      const p = state.profile;
      $('#cust-name').value = p.honoreeName || '';
      $('#cust-dates').value = p.datesLabel || '';
      $('#cust-subtitle').value = p.subtitle || '';
      $('#cust-signature').value = p.familySignature || '';
      $('#cust-salutation').value = p.thankYouSalutation || '';
      $('#cust-message').value = p.thankYouMessage || '';
      pendingPortraitDataUrl = p.portraitDataUrl || '';
      fileInput.value = '';
      renderManageLists();
      modal.classList.remove('hidden');
      document.body.classList.add('modal-open');
    }

    function closeModal() {
      modal.classList.add('hidden');
      document.body.classList.remove('modal-open');
    }

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 1_800_000) {
        showToast('Please choose an image smaller than 1.8 MB.');
        fileInput.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        pendingPortraitDataUrl = String(reader.result || '');
        showToast('Portrait selected — click Save Changes to apply.');
      };
      reader.readAsDataURL(file);
    });

    clearPortraitBtn.addEventListener('click', () => {
      pendingPortraitDataUrl = '';
      fileInput.value = '';
      showToast('Reverted to the Royal Dove Crest — click Save Changes.');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const updated = {
        honoreeName: $('#cust-name').value.trim(),
        datesLabel: $('#cust-dates').value.trim(),
        subtitle: $('#cust-subtitle').value.trim(),
        familySignature: $('#cust-signature').value.trim(),
        thankYouSalutation: $('#cust-salutation').value.trim(),
        thankYouMessage: $('#cust-message').value.trim(),
        portraitDataUrl: pendingPortraitDataUrl !== null ? pendingPortraitDataUrl : state.profile.portraitDataUrl
      };

      if (serverAvailable) {
        try {
          const res = await apiRequest('/api/profile', {
            method: 'POST',
            body: JSON.stringify(updated)
          });
          state.profile = res.profile;
        } catch (err) {
          showToast(err.message);
          return;
        }
      } else {
        state.profile = { ...state.profile, ...updated };
      }

      saveLocalBackup();
      renderProfile();
      renderKeepsakeCanvas();
      closeModal();
      showToast('Tribute details saved!');
    });
  }

  function renderAll() {
    renderProfile();
    renderCandles();
    renderMemoryHearts();
    renderTributes();
    renderKeepsakeCanvas();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientCanvas();
    initEnvelope();
    initResponsiveNav();
    initHymnControls();
    initScriptureTabs();
    initBlessingButton();
    initCandleForm();
    initMemoryCards();
    initGuestbook();
    initKeepsakeStudio();
    initCustomizeModal();
    initData();
  });
})();
