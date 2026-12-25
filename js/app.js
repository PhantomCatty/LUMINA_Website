/* ==========================================================================
   LUMINA: Echoes of Astalia — Editorial Cinema Interactive Controller
   ========================================================================== */
(() => {
  const DATA = window.LUMINA_DATA;
  if (!DATA) return;

  /* ------------------------------------------------------------------------
     1. Topbar Scroll State, Reading Hairline & Active Section Spy
     ------------------------------------------------------------------------ */
  const topbar = document.getElementById('topbar');
  const scrollFill = document.getElementById('scroll-fill');
  const sections = Array.from(document.querySelectorAll('section[data-act]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

  function onScroll() {
    const y = window.scrollY;
    topbar?.classList.toggle('is-scrolled', y > 16);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollFill) {
      scrollFill.style.width = `${Math.min(100, Math.max(0, (y / maxScroll) * 100)).toFixed(2)}%`;
    }

    const triggerLine = window.innerHeight * 0.34;
    let current = sections[0]?.id || '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= triggerLine) current = sec.id;
    }
    for (const a of navLinks) {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ------------------------------------------------------------------------
     2. Hero 100vh Full-Bleed Cinema Channel Switcher + Offscreen Auto-Pause
     ------------------------------------------------------------------------ */
  const heroSection = document.getElementById('hero');
  const heroVideo = document.getElementById('hero-bg-video');
  const heroStill = document.getElementById('hero-bg-still');
  const channelList = document.getElementById('hero-channel-list');
  let activeHeroChannel = 'reel';
  let heroInView = true;

  function syncHeroVideoPlayback() {
    if (!heroVideo) return;
    const shouldPlay = activeHeroChannel === 'reel' && heroInView && !document.hidden;
    if (shouldPlay) {
      if (heroVideo.paused) heroVideo.play().catch(() => {});
    } else if (!heroVideo.paused) {
      heroVideo.pause();
    }
  }

  function selectHeroChannel(channelId) {
    const ch = DATA.heroChannels.find((c) => c.id === channelId) || DATA.heroChannels[0];
    if (!ch) return;
    activeHeroChannel = ch.id;

    if (ch.type === 'video' && heroVideo && heroStill) {
      heroStill.classList.add('is-hidden');
      heroVideo.classList.remove('is-hidden');
      syncHeroVideoPlayback();
    } else if (heroStill && heroVideo) {
      heroStill.src = ch.src;
      heroStill.classList.remove('is-hidden');
      heroVideo.classList.add('is-hidden');
      heroVideo.pause();
    }

    channelList?.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.channel === ch.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  if (heroSection && 'IntersectionObserver' in window) {
    const heroIo = new IntersectionObserver(
      (entries) => {
        heroInView = entries.some((e) => e.isIntersecting);
        syncHeroVideoPlayback();
      },
      { threshold: 0.05 }
    );
    heroIo.observe(heroSection);
  }
  document.addEventListener('visibilitychange', syncHeroVideoPlayback);

  if (channelList) {
    channelList.innerHTML = DATA.heroChannels
      .map(
        (ch, i) => `
      <button type="button" class="channel-btn${i === 0 ? ' is-active' : ''}" data-channel="${ch.id}" aria-pressed="${i === 0}">
        <span>${ch.index} // ${ch.label}</span>
        <span>${ch.type === 'video' ? 'LOOP' : 'STILL'}</span>
      </button>`
      )
      .join('');
    channelList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-channel]');
      if (btn) selectHeroChannel(btn.dataset.channel);
    });
  }

  /* ------------------------------------------------------------------------
     3. Global Lightbox
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox]');
    if (!trigger) return;
    const img = trigger.tagName === 'IMG' ? trigger : trigger.querySelector('img');
    if (!img) return;
    openLightbox(
      trigger.getAttribute('data-full') || img.currentSrc || img.src,
      img.alt,
      trigger.getAttribute('data-caption') || img.alt
    );
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ------------------------------------------------------------------------
     4. Act 01: Frameless Widescreen Cinema Theater (Local MP4 + Optional YouTube)
     ------------------------------------------------------------------------ */
  const theaterFrame = document.getElementById('theater-frame');
  const theaterVideo = document.getElementById('theater-video');
  const theaterDesc = document.getElementById('theater-desc');
  const theaterCode = document.getElementById('theater-code');
  const theaterExtLink = document.getElementById('theater-ext-link');
  const theaterTabs = document.getElementById('theater-tabs');

  function mountYoutubeIframe(clip, targetNode) {
    if (audio && !audio.paused) audio.pause();
    if (heroVideo && !heroVideo.paused) heroVideo.pause();
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${clip.youtubeId}?autoplay=1&rel=0`;
    iframe.title = clip.title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    targetNode.replaceWith(iframe);
  }

  function selectClip(clipId, autoPlay = false) {
    const clip = DATA.footage.find((c) => c.id === clipId) || DATA.footage[0];
    if (!clip || !theaterFrame || !theaterVideo) return;

    // Remove any previously mounted YouTube facade/iframe
    theaterFrame.querySelector('.yt-facade')?.remove();
    theaterFrame.querySelector('iframe')?.remove();

    if (clip.youtubeId) {
      theaterVideo.pause();
      theaterVideo.hidden = true;
      const facade = document.createElement('div');
      facade.className = 'yt-facade';
      facade.innerHTML = `
        <img src="${clip.poster}" alt="${clip.title}">
        <button type="button" class="yt-play-trigger">PLAY OFFICIAL TRAILER ON YOUTUBE ▶</button>
        <a class="yt-direct-link" href="${clip.youtubeUrl}" target="_blank" rel="noopener">OPEN DIRECTLY ON YOUTUBE ↗</a>`;
      facade.querySelector('button').addEventListener('click', () => mountYoutubeIframe(clip, facade));
      theaterFrame.appendChild(facade);
      if (theaterExtLink) {
        theaterExtLink.href = clip.youtubeUrl;
        theaterExtLink.hidden = false;
      }
      if (autoPlay) mountYoutubeIframe(clip, facade);
    } else {
      theaterVideo.hidden = false;
      theaterVideo.pause();
      theaterVideo.poster = clip.poster;
      theaterVideo.src = clip.src;
      theaterVideo.load();
      if (theaterExtLink) theaterExtLink.hidden = true;
      if (autoPlay) theaterVideo.play().catch(() => {});
    }

    if (theaterDesc) theaterDesc.textContent = clip.description;
    if (theaterCode) theaterCode.textContent = `REEL ${clip.index} / 04`;

    theaterTabs?.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.clip === clip.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  if (theaterTabs) {
    theaterTabs.innerHTML = DATA.footage
      .map(
        (c, i) => `
      <button type="button" class="theater-tab${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-clip="${c.id}">
        <span>${c.index} // ${c.subtitle}</span>
        <strong>${c.title}</strong>
      </button>`
      )
      .join('');
    theaterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-clip]');
      if (btn) selectClip(btn.dataset.clip, false);
    });
    selectClip(DATA.footage[0].id, false);
  }

  // Hero "Watch with Audio" shortcut jumps to theater and starts trailer
  document.getElementById('hero-watch-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('footage')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => selectClip('trailer', true), 450);
  });

  /* ------------------------------------------------------------------------
     5. Pillar 01: Frameless Lighting Evidence Plate Switcher
     ------------------------------------------------------------------------ */
  const lightImg = document.getElementById('lighting-plate-img');
  const lightFrame = document.getElementById('lighting-plate-frame');
  const lightTitle = document.getElementById('lighting-plate-title');
  const lightCaption = document.getElementById('lighting-plate-caption');
  const lightSwitcher = document.getElementById('lighting-switcher');

  function selectLightingPlate(id) {
    const p = DATA.lightingPlates.find((x) => x.id === id) || DATA.lightingPlates[0];
    if (!p || !lightImg) return;
    lightImg.src = p.src;
    lightImg.alt = p.alt;
    if (lightTitle) lightTitle.textContent = `${p.time} // ${p.label}`;
    if (lightCaption) lightCaption.textContent = p.caption;
    if (lightFrame) lightFrame.setAttribute('data-caption', `${p.time} ${p.label} — ${p.caption}`);

    lightSwitcher?.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.plate === p.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  if (lightSwitcher) {
    lightSwitcher.innerHTML = DATA.lightingPlates
      .map(
        (p, i) => `
      <button type="button" class="plate-btn${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-plate="${p.id}">
        <span>${p.index} // ${p.time}</span>
        <strong>${p.label}</strong>
      </button>`
      )
      .join('');
    lightSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-plate]');
      if (btn) selectLightingPlate(btn.dataset.plate);
    });
    selectLightingPlate(DATA.lightingPlates[0].id);
  }

  /* ------------------------------------------------------------------------
     6. Pillar 02: Interactive Hairline OS & Dual-Process IPC Stack
     ------------------------------------------------------------------------ */
  const osStack = document.getElementById('os-stack-buttons');
  const ipcBadge = document.getElementById('ipc-badge');
  const ipcTitle = document.getElementById('ipc-title');
  const ipcSummary = document.getElementById('ipc-summary');
  const ipcApis = document.getElementById('ipc-apis');
  const ipcSafeguard = document.getElementById('ipc-safeguard');

  function selectOsLayer(id) {
    const layer = DATA.osLayers.find((l) => l.id === id) || DATA.osLayers[0];
    if (!layer) return;
    if (ipcBadge) ipcBadge.textContent = `${layer.num} // ${layer.badge}`;
    if (ipcTitle) ipcTitle.textContent = layer.title;
    if (ipcSummary) ipcSummary.textContent = layer.summary;
    if (ipcApis) ipcApis.innerHTML = layer.apis.map((a) => `<span>${a}</span>`).join('');
    if (ipcSafeguard) ipcSafeguard.textContent = layer.safeguard;

    osStack?.querySelectorAll('button[data-layer]').forEach((btn) => {
      const active = btn.dataset.layer === layer.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  if (osStack) {
    osStack.innerHTML = DATA.osLayers
      .map(
        (l, i) => `
      <button type="button" class="layer-row-btn${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-layer="${l.id}">
        <span class="l-num">${l.num}</span>
        <span><strong>${l.title}</strong><small>${l.short}</small></span>
        <span class="mono" style="color:var(--dark-ink-muted)">${l.badge}</span>
      </button>`
      )
      .join('');
    osStack.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-layer]');
      if (btn) selectOsLayer(btn.dataset.layer);
    });
    selectOsLayer(DATA.osLayers[0].id);
  }

  /* ------------------------------------------------------------------------
     7. Pillar 03: Character AI State Machine & Telemetry Budget Comparator
     ------------------------------------------------------------------------ */
  const aiTabs = document.getElementById('ai-state-tabs');
  const aiTag = document.getElementById('ai-state-tag');
  const aiTitle = document.getElementById('ai-state-title');
  const aiDesc = document.getElementById('ai-state-desc');
  const aiSteps = document.getElementById('ai-state-steps');
  const aiNote = document.getElementById('ai-state-note');

  function selectAiState(id) {
    const st = DATA.aiStates.find((s) => s.id === id) || DATA.aiStates[0];
    if (!st) return;
    if (aiTag) aiTag.textContent = st.tag;
    if (aiTitle) aiTitle.textContent = st.title;
    if (aiDesc) aiDesc.textContent = st.description;
    if (aiSteps) aiSteps.innerHTML = st.steps.map((s, idx) => `<li><b>0${idx + 1}</b>${s}</li>`).join('');
    if (aiNote) aiNote.textContent = st.note;

    aiTabs?.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.state === st.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  if (aiTabs) {
    aiTabs.innerHTML = DATA.aiStates
      .map(
        (s, i) => `
      <button type="button" class="u-tab${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-state="${s.id}">
        ${s.label}
      </button>`
      )
      .join('');
    aiTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-state]');
      if (btn) selectAiState(btn.dataset.state);
    });
    selectAiState(DATA.aiStates[0].id);
  }

  const budgetBtns = document.querySelectorAll('button[data-budget]');
  const budgetSummary = document.getElementById('budget-summary');
  const budgetRows = document.getElementById('budget-rows');

  function selectBudget(mode) {
    const cfg = DATA.budgets[mode] || DATA.budgets.active;
    if (budgetSummary) budgetSummary.textContent = cfg.summary;
    if (budgetRows) {
      budgetRows.innerHTML = cfg.rows
        .map(
          (r) => `
        <div class="budget-metric">
          <div class="budget-metric-top">
            <strong>${r.name}</strong>
            <span>${r.value}</span>
          </div>
          <div class="hairline-meter"><i style="width:${r.pct}%"></i></div>
          <small>${r.detail}</small>
        </div>`
        )
        .join('');
    }
    budgetBtns.forEach((btn) => {
      const active = btn.dataset.budget === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  budgetBtns.forEach((b) => b.addEventListener('click', () => selectBudget(b.dataset.budget)));
  selectBudget('active');

  /* ------------------------------------------------------------------------
     8. Verified Source Code Slice Vault
     ------------------------------------------------------------------------ */
  const codeTabs = document.getElementById('code-tabs');
  const codePath = document.getElementById('code-path');
  const codeNote = document.getElementById('code-note');
  const codeBody = document.getElementById('code-body');
  const codeCopy = document.getElementById('code-copy');
  let currentCode = '';

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlight(raw) {
    const esc = escapeHtml(raw);
    const re = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:public|private|static|readonly|class|void|bool|int|float|float2|float3|float4|float3x3|string|var|new|if|else|for|return|out|ref|extern|typeof|throw|true|false|null|IntPtr)\b|\b(?:Texture2D|Vector4|Vector2|Light|EventID|Type|Dictionary|Entry|SHFILEINFO|DesktopPetMessage|BillSettlementData|GameLocale|NativeWindowAPI|TextureFormat|TextureWrapMode|FilterMode|HideFlags|Mathf|InvalidOperationException|CharacterBrainModel)\b|\b\d+(?:\.\d+)?f?\b)/g;
    return esc.replace(re, (m) => {
      if (m.startsWith('//')) return `<span class="tok-cm">${m}</span>`;
      if (m.startsWith('"')) return `<span class="tok-str">${m}</span>`;
      if (/^\d/.test(m)) return `<span class="tok-num">${m}</span>`;
      if (/^[A-Z]/.test(m)) return `<span class="tok-type">${m}</span>`;
      return `<span class="tok-kw">${m}</span>`;
    });
  }

  function selectCode(id) {
    const s = DATA.codeSlices.find((x) => x.id === id) || DATA.codeSlices[0];
    if (!s) return;
    currentCode = s.code;
    if (codePath) codePath.textContent = `${s.path}  //  ${s.lang}`;
    if (codeNote) codeNote.textContent = s.annotation;
    if (codeBody) codeBody.innerHTML = highlight(s.code);
    codeTabs?.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.slice === s.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  if (codeTabs) {
    codeTabs.innerHTML = DATA.codeSlices
      .map(
        (s, i) => `
      <button type="button" class="u-tab${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-slice="${s.id}">
        ${s.label}
      </button>`
      )
      .join('');
    codeTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-slice]');
      if (btn) selectCode(btn.dataset.slice);
    });
    selectCode(DATA.codeSlices[0].id);
  }

  codeCopy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      codeCopy.textContent = 'COPIED ✓';
      setTimeout(() => (codeCopy.textContent = 'COPY EXCERPT'), 1400);
    } catch {
      codeCopy.textContent = 'SELECT TO COPY';
    }
  });

  /* ------------------------------------------------------------------------
     9. Act 03: Frameless Cosmic 3D Character Stage (<model-viewer> + Draco)
     ------------------------------------------------------------------------ */
  const modelStage = document.getElementById('model-stage');
  const modelStatus = document.getElementById('model-status');
  const resetBtn = document.getElementById('model-reset');
  const autoRotateBtn = document.getElementById('model-autorotate');
  let viewer = null;
  let loaded = false;
  let userAutoRotate = true;

  const DEFAULT_ORBIT = '0deg 80deg 105%';
  const DEFAULT_TARGET = 'auto auto auto';

  async function mountModelViewer() {
    if (loaded || !modelStage) return;
    loaded = true;
    if (modelStatus) modelStatus.textContent = 'LOADING DRACO 3D ENGINE…';
    try {
      const dracoUrl = new URL('./vendor/draco/', document.baseURI).href;
      self.ModelViewerElement = self.ModelViewerElement || {};
      self.ModelViewerElement.dracoDecoderLocation = dracoUrl;
      await import(new URL('./vendor/model-viewer.min.js', document.baseURI).href);
      const MV = customElements.get('model-viewer');
      if (MV) {
        MV.dracoDecoderLocation = dracoUrl;
      }
      const mv = document.createElement('model-viewer');
      mv.setAttribute('alt', 'Interactive 3D character model of Astalia Stellaris');
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('disable-pan', '');
      mv.setAttribute('touch-action', 'pan-y');
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('auto-rotate-delay', '800');
      mv.setAttribute('rotation-per-second', '14deg');
      mv.setAttribute('interaction-prompt', 'none');
      mv.setAttribute('shadow-intensity', '0.5');
      mv.setAttribute('exposure', '1.08');
      mv.setAttribute('camera-orbit', DEFAULT_ORBIT);
      mv.setAttribute('camera-target', DEFAULT_TARGET);
      mv.setAttribute('min-camera-orbit', 'auto 22deg auto');
      mv.setAttribute('max-camera-orbit', 'auto 86deg auto');
      mv.setAttribute('src', 'media/astalia-fixed.glb');

      mv.addEventListener('load', () => {
        if (modelStatus) modelStatus.textContent = 'LIVE WEBGL · DRAG TO ORBIT · SCROLL TO ZOOM';
      });
      mv.addEventListener('error', () => {
        if (modelStatus) modelStatus.textContent = '3D MODEL LOAD FAILED · SHOWING FALLBACK';
      });

      modelStage.replaceChildren(mv);
      viewer = mv;

      // Pause WebGL auto-rotate when 3D stage is scrolled offscreen to keep scroll silky smooth
      if ('IntersectionObserver' in window) {
        const mvIo = new IntersectionObserver(
          (entries) => {
            const visible = entries.some((e) => e.isIntersecting);
            if (!viewer) return;
            if (visible && userAutoRotate) viewer.setAttribute('auto-rotate', '');
            else viewer.removeAttribute('auto-rotate');
          },
          { threshold: 0.05 }
        );
        mvIo.observe(modelStage);
      }
    } catch {
      if (modelStatus) modelStatus.textContent = '3D ENGINE UNAVAILABLE · SHOWING RENDER STILL';
    }
  }

  if (modelStage && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          mountModelViewer();
          io.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );
    io.observe(modelStage);
  } else {
    mountModelViewer();
  }

  resetBtn?.addEventListener('click', () => {
    if (!viewer) return;
    viewer.cameraOrbit = DEFAULT_ORBIT;
    viewer.cameraTarget = DEFAULT_TARGET;
    viewer.fieldOfView = 'auto';
  });

  autoRotateBtn?.addEventListener('click', () => {
    if (!viewer) return;
    userAutoRotate = !userAutoRotate;
    if (!userAutoRotate) {
      viewer.removeAttribute('auto-rotate');
      autoRotateBtn.textContent = 'AUTO-ROTATE: OFF';
      autoRotateBtn.classList.remove('is-active');
    } else {
      viewer.setAttribute('auto-rotate', '');
      autoRotateBtn.textContent = 'AUTO-ROTATE: ON';
      autoRotateBtn.classList.add('is-active');
    }
  });

  /* ------------------------------------------------------------------------
     10. Collapsible Soundtrack Popup Player (Play/Pause, Prev, Next, Seek, Vol)
     ------------------------------------------------------------------------ */
  const audio = document.getElementById('ost-audio');
  const navAudioBtn = document.getElementById('nav-audio-btn');
  const navAudioLabel = document.getElementById('nav-audio-label');
  const openOstInline = document.getElementById('open-ost-inline');
  const ostPopover = document.getElementById('ost-popover');
  const ostPopClose = document.getElementById('ost-pop-close');
  const ostPlayToggle = document.getElementById('ost-play-toggle');
  const ostIconPlay = document.getElementById('ost-icon-play');
  const ostIconPause = document.getElementById('ost-icon-pause');
  const ostPrev = document.getElementById('ost-prev');
  const ostNext = document.getElementById('ost-next');
  const ostVolume = document.getElementById('ost-volume');
  const vinylRing = document.getElementById('vinyl-ring');
  const vinylCover = document.getElementById('vinyl-cover');
  const ostNow = document.getElementById('ost-now');
  const ostNowSub = document.getElementById('ost-now-sub');
  const ostRows = document.getElementById('ost-track-rows');
  const ostSeek = document.getElementById('ost-seek');
  const ostElapsed = document.getElementById('ost-elapsed');
  const ostDuration = document.getElementById('ost-duration');

  let trackIndex = 0;
  let userWantedAudio = false;

  function fmt(sec) {
    if (!Number.isFinite(sec)) return '0:00';
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  function setPopoverOpen(open) {
    if (!ostPopover) return;
    ostPopover.hidden = !open;
    navAudioBtn?.setAttribute('aria-expanded', String(open));
  }

  navAudioBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverOpen(ostPopover?.hidden ?? true);
  });

  openOstInline?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverOpen(true);
    if (audio && audio.paused) {
      userWantedAudio = true;
      audio.play().catch(() => {});
    }
  });

  ostPopClose?.addEventListener('click', () => setPopoverOpen(false));

  document.addEventListener('click', (e) => {
    if (!ostPopover || ostPopover.hidden) return;
    if (!ostPopover.contains(e.target) && !navAudioBtn?.contains(e.target) && !openOstInline?.contains(e.target)) {
      setPopoverOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ostPopover && !ostPopover.hidden) setPopoverOpen(false);
  });

  function syncPlayState(isPlaying) {
    navAudioBtn?.classList.toggle('is-playing', isPlaying);
    vinylRing?.classList.toggle('is-playing', isPlaying);
    if (ostIconPlay) ostIconPlay.hidden = isPlaying;
    if (ostIconPause) ostIconPause.hidden = !isPlaying;
    if (navAudioLabel) navAudioLabel.textContent = isPlaying ? 'PLAYING' : 'OST';
    ostRows?.querySelectorAll('button').forEach((btn, i) => {
      const badge = btn.querySelector('.row-state');
      if (badge) badge.textContent = i === trackIndex && isPlaying ? 'PLAYING' : 'PLAY ▶';
    });
  }

  function loadTrack(idx, playNow = false) {
    trackIndex = (idx + DATA.tracks.length) % DATA.tracks.length;
    const t = DATA.tracks[trackIndex];
    if (!audio || !t) return;
    audio.src = t.src;
    if (vinylCover) vinylCover.src = t.cover;
    if (ostNow) ostNow.textContent = t.title;
    if (ostNowSub) ostNowSub.textContent = t.subtitle;
    if (ostSeek) ostSeek.value = '0';
    if (ostElapsed) ostElapsed.textContent = '0:00';
    if (ostDuration) ostDuration.textContent = '0:00';
    ostRows?.querySelectorAll('button').forEach((btn, i) => btn.classList.toggle('is-active', i === trackIndex));

    if (playNow) {
      userWantedAudio = true;
      audio.play().catch(() => {});
    } else {
      syncPlayState(false);
    }
  }

  if (ostRows) {
    ostRows.innerHTML = DATA.tracks
      .map(
        (t, i) => `
      <button type="button" class="ost-row${i === 0 ? ' is-active' : ''}" data-track="${i}">
        <span class="mono">0${i + 1}</span>
        <span><strong>${t.title}</strong><small>${t.subtitle}</small></span>
        <span class="mono row-state">PLAY ▶</span>
      </button>`
      )
      .join('');
    ostRows.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-track]');
      if (!btn) return;
      const idx = Number(btn.dataset.track);
      if (idx === trackIndex && audio && !audio.paused) {
        userWantedAudio = false;
        audio.pause();
      } else {
        loadTrack(idx, true);
      }
    });
  }

  ostPlayToggle?.addEventListener('click', () => {
    if (!audio) return;
    if (audio.paused) {
      userWantedAudio = true;
      audio.play().catch(() => {});
    } else {
      userWantedAudio = false;
      audio.pause();
    }
  });

  ostPrev?.addEventListener('click', () => loadTrack(trackIndex - 1, true));
  ostNext?.addEventListener('click', () => loadTrack(trackIndex + 1, true));

  ostVolume?.addEventListener('input', () => {
    if (audio) audio.volume = Number(ostVolume.value);
  });

  ostSeek?.addEventListener('input', () => {
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = (Number(ostSeek.value) / 100) * audio.duration;
  });

  if (audio) {
    audio.volume = 0.45;
    audio.addEventListener('play', () => syncPlayState(true));
    audio.addEventListener('pause', () => syncPlayState(false));
    audio.addEventListener('loadedmetadata', () => {
      if (ostDuration) ostDuration.textContent = fmt(audio.duration);
    });
    audio.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      if (ostSeek) ostSeek.value = String((audio.currentTime / audio.duration) * 100);
      if (ostElapsed) ostElapsed.textContent = fmt(audio.currentTime);
      if (ostDuration) ostDuration.textContent = fmt(audio.duration);
    });
    audio.addEventListener('ended', () => loadTrack(trackIndex + 1, true));
    loadTrack(0, false);
  }

  theaterVideo?.addEventListener('play', () => {
    if (audio && !audio.paused) audio.pause();
  });
  theaterVideo?.addEventListener('pause', () => {
    if (userWantedAudio && audio && audio.paused) audio.play().catch(() => {});
  });
  theaterVideo?.addEventListener('ended', () => {
    if (userWantedAudio && audio && audio.paused) audio.play().catch(() => {});
  });
})();
