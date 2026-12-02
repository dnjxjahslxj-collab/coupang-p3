(() => {
  'use strict';

  const TABS = ['home', 'ebook', 'motion', 'presentation'];
  const TOTAL_SLIDES = 6;

  // Fallback mirror of ppt/notes.json in case index.html is opened over file:// without a local HTTP server
  const FALLBACK_NOTES = [
    {
      slide: 1,
      title: '배송기사 이탈 예측과 리텐션 정책',
      note: '안녕하세요, 정윤수입니다. 배송기사가 왜 그만두는지, 어떻게 막을지 발표하겠습니다.'
    },
    {
      slide: 2,
      title: '목차',
      note: '순서는 세 가지입니다. 문제, 결과, 제안입니다.'
    },
    {
      slide: 3,
      title: '문제: 기사 4명 중 1명 이상이 이탈',
      note: '배송기사 4명 중 1명 이상이 6개월 안에 그만둡니다. 3,000명 중 826명, 27.5%입니다. 위탁 기사는 직고용의 약 1.8배로 더 많이 떠납니다. 쉬는 날이 적고 면담이 없을수록 이탈이 많았습니다. 다만 원인이 아니라 관련성입니다.'
    },
    {
      slide: 4,
      title: '결과: 함께 개선하면 이탈률 18.7%',
      note: '(AI가 위험 상위 10%, 300명을 골랐더니 실제 이탈률이 65%였습니다. 평균의 2.4배입니다. 휴무를 하루 늘리고, 근무를 1시간 줄이고, 면담을 2번 더 하면 이탈률이 27.4%에서 18.7%로 내려갑니다. 모델의 예측치이지 실제 효과는 아닙니다.'
    },
    {
      slide: 5,
      title: '제안: 면담부터 시작해 단계적 확대',
      note: '첫째, 비용이 가장 적은 면담부터 합니다. 투자수익률이 +261%로 가장 높습니다. 둘째, 휴무 +1일은 시범 적용해서 비용을 확인합니다. 셋째, 지역별로 나눠 도입하며 효과를 비교합니다. 위험 점수는 지원 대상을 고르는 데만 씁니다.'
    },
    {
      slide: 6,
      title: '감사합니다',
      note: "감사합니다. 핵심은 '예측에서 예방으로'입니다."
    }
  ];

  const state = {
    activeTab: 'home',
    ebookLoaded: false,
    currentSlide: 1,
    notesVisible: false,
    notesData: FALLBACK_NOTES
  };

  // DOM References
  const tabButtons = Array.from(document.querySelectorAll('.nav-tab[data-tab]'));
  const panels = Array.from(document.querySelectorAll('.tab-panel[data-panel]'));
  const brandLink = document.querySelector('.brand[data-route]');
  const launchCards = Array.from(document.querySelectorAll('.launch-card[data-go-tab]'));
  const fullscreenBtn = document.getElementById('btn-fullscreen');

  const ebookFrame = document.getElementById('ebook-frame');
  const motionFrame = document.getElementById('motion-frame');

  const pptSlideImg = document.getElementById('ppt-slide-img');
  const pptCounter = document.getElementById('ppt-counter');
  const pptPrevBtn = document.getElementById('ppt-prev');
  const pptNextBtn = document.getElementById('ppt-next');
  const pptDotsContainer = document.getElementById('ppt-dots');
  const notesToggleBtn = document.getElementById('btn-notes-toggle');
  const notesCloseBtn = document.getElementById('btn-notes-close');
  const notesDrawer = document.getElementById('ppt-notes-drawer');
  const notesSlideTitle = document.getElementById('notes-slide-title');
  const notesBody = document.getElementById('notes-body');

  // ---------- Utility Guards ----------
  function isEditableTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function isInteractiveControl(target) {
    if (!target || !(target instanceof Element)) return false;
    const tag = target.tagName;
    return tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  // ---------- Iframe Lifecycle ----------
  function loadEbookIfNeeded() {
    if (!ebookFrame) return;
    if (!state.ebookLoaded) {
      const src = ebookFrame.getAttribute('data-src');
      if (src) {
        ebookFrame.setAttribute('src', src);
        state.ebookLoaded = true;
      }
    } else {
      triggerFrameResize(ebookFrame);
    }
  }

  function loadMotionFrame() {
    if (!motionFrame) return;
    const src = motionFrame.getAttribute('data-src');
    if (src) {
      motionFrame.setAttribute('src', src);
    }
  }

  function unloadMotionFrame() {
    if (!motionFrame) return;
    const currentSrc = motionFrame.getAttribute('src');
    if (currentSrc && currentSrc !== 'about:blank') {
      motionFrame.setAttribute('src', 'about:blank');
    }
  }

  function triggerFrameResize(frame) {
    if (!frame) return;
    requestAnimationFrame(() => {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.dispatchEvent(new Event('resize'));
        }
      } catch (_) {
        // Cross-origin safety fallback
      }
    });
  }

  // ---------- Tab Routing ----------
  function getTabFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    return TABS.includes(raw) ? raw : 'home';
  }

  function switchTab(nextTab, options = {}) {
    const { updateHash = true } = options;
    const targetTab = TABS.includes(nextTab) ? nextTab : 'home';
    const prevTab = state.activeTab;

    if (prevTab === 'motion' && targetTab !== 'motion') {
      unloadMotionFrame();
    }

    if (prevTab !== targetTab && document.activeElement && document.activeElement !== document.body) {
      if (typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      window.focus();
    }

    state.activeTab = targetTab;

    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === targetTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    panels.forEach((panel) => {
      const active = panel.dataset.panel === targetTab;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (targetTab === 'ebook') {
      loadEbookIfNeeded();
    } else if (targetTab === 'motion' && prevTab !== 'motion') {
      loadMotionFrame();
    } else if (targetTab === 'motion' && !motionFrame.getAttribute('src')) {
      loadMotionFrame();
    }

    if (updateHash && window.location.hash !== `#${targetTab}`) {
      if (targetTab === 'home' && !window.location.hash) {
        // Keep root URL clean on initial HOME entry
      } else {
        window.location.hash = `#${targetTab}`;
      }
    }
  }

  // ---------- Fullscreen ----------
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const rootEl = document.documentElement;
      if (rootEl.requestFullscreen) {
        rootEl.requestFullscreen().catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    document.body.classList.toggle('is-fullscreen', isFs);
    if (state.activeTab === 'ebook') {
      triggerFrameResize(ebookFrame);
    }
  });

  // ---------- PPT Viewer ----------
  function buildSlideDots() {
    if (!pptDotsContainer) return;
    pptDotsContainer.innerHTML = '';
    for (let i = 1; i <= TOTAL_SLIDES; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ppt-dot';
      dot.dataset.slide = String(i);
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `${i}번 슬라이드로 이동`);
      dot.addEventListener('click', () => goToSlide(i));
      pptDotsContainer.appendChild(dot);
    }
  }

  function preloadSlides() {
    for (let i = 1; i <= TOTAL_SLIDES; i += 1) {
      const img = new Image();
      img.src = `./ppt/slides/s-${i}.png`;
    }
  }

  function renderNotes() {
    if (!notesDrawer || !notesSlideTitle || !notesBody) return;
    const entry = state.notesData.find((item) => Number(item.slide) === state.currentSlide);
    const titleSuffix = entry && entry.title ? ` · ${entry.title}` : '';
    notesSlideTitle.textContent = `슬라이드 ${state.currentSlide}${titleSuffix}`;
    notesBody.textContent = entry && entry.note
      ? entry.note
      : '이 슬라이드에 등록된 발표자 노트가 없습니다.';
  }

  function setNotesVisible(visible) {
    state.notesVisible = Boolean(visible);
    if (notesDrawer) {
      notesDrawer.hidden = !state.notesVisible;
    }
    if (notesToggleBtn) {
      notesToggleBtn.classList.toggle('is-active', state.notesVisible);
      notesToggleBtn.setAttribute('aria-expanded', String(state.notesVisible));
    }
    if (state.notesVisible) {
      renderNotes();
    }
  }

  function goToSlide(slideNum) {
    const clamped = Math.max(1, Math.min(TOTAL_SLIDES, slideNum));
    state.currentSlide = clamped;

    if (pptSlideImg) {
      pptSlideImg.src = `./ppt/slides/s-${clamped}.png`;
      pptSlideImg.alt = `발표 슬라이드 ${clamped} / ${TOTAL_SLIDES}`;
    }
    if (pptCounter) {
      pptCounter.textContent = `${clamped} / ${TOTAL_SLIDES}`;
    }
    if (pptPrevBtn) {
      pptPrevBtn.disabled = clamped <= 1;
    }
    if (pptNextBtn) {
      pptNextBtn.disabled = clamped >= TOTAL_SLIDES;
    }

    const dots = pptDotsContainer ? Array.from(pptDotsContainer.querySelectorAll('.ppt-dot')) : [];
    dots.forEach((dot) => {
      const isCurrent = Number(dot.dataset.slide) === clamped;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });

    if (state.notesVisible) {
      renderNotes();
    }
  }

  async function loadSpeakerNotes() {
    try {
      const res = await fetch('./ppt/notes.json', { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        state.notesData = json;
        if (state.notesVisible) renderNotes();
      }
    } catch (_) {
      // Keep FALLBACK_NOTES when fetch is unavailable (e.g. file://)
    }
  }

  // ---------- Keyboard Handling (Parent + Same-Origin Iframes) ----------
  function handleGlobalShortcut(e, source = 'parent') {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    const key = e.key;

    if (key === '1' || key === '2' || key === '3' || key === '4') {
      const idx = Number(key) - 1;
      e.preventDefault();
      switchTab(TABS[idx]);
      return;
    }

    if (key === 'f' || key === 'F') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    if (state.activeTab === 'presentation') {
      if (key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(state.currentSlide - 1);
      } else if (key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(state.currentSlide + 1);
      } else if (key === 'n' || key === 'N') {
        e.preventDefault();
        setNotesVisible(!state.notesVisible);
      }
      return;
    }

    // Forward parent-level arrow keys to E-BOOK if focus is outside the iframe
    if (state.activeTab === 'ebook' && source === 'parent') {
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        try {
          const btnId = key === 'ArrowLeft' ? 'prev' : 'next';
          const btn = ebookFrame?.contentDocument?.getElementById(btnId);
          if (btn) {
            e.preventDefault();
            btn.click();
          }
        } catch (_) {
          // Ignore cross-origin
        }
      }
      return;
    }

    // Forward parent-level Space to Motion Effect when focus is not on another action control
    if (state.activeTab === 'motion' && source === 'parent' && key === ' ') {
      const target = e.target;
      const isNavOrLaunch = target instanceof Element && (target.classList.contains('nav-tab') || target.classList.contains('launch-card'));
      if (!isNavOrLaunch && isInteractiveControl(target)) return;
      try {
        const playBtn = motionFrame?.contentDocument?.getElementById('bplay');
        if (playBtn) {
          e.preventDefault();
          playBtn.click();
        }
      } catch (_) {
        // Ignore cross-origin
      }
    }
  }

  function bindIframeKeyBridge(frame) {
    if (!frame) return;
    frame.addEventListener('load', () => {
      try {
        const win = frame.contentWindow;
        const doc = frame.contentDocument;
        if (!win || !doc || win.location.href === 'about:blank') return;

        doc.addEventListener('keydown', (e) => {
          handleGlobalShortcut(e, 'iframe');
        });
      } catch (_) {
        // Ignore if cross-origin
      }
    });
  }

  // ---------- Event Wiring ----------
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('home');
    });
  }

  launchCards.forEach((card) => {
    card.addEventListener('click', () => {
      switchTab(card.dataset.goTab);
    });
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', toggleFullscreen);
  }

  if (pptPrevBtn) {
    pptPrevBtn.addEventListener('click', () => goToSlide(state.currentSlide - 1));
  }

  if (pptNextBtn) {
    pptNextBtn.addEventListener('click', () => goToSlide(state.currentSlide + 1));
  }

  if (notesToggleBtn) {
    notesToggleBtn.addEventListener('click', () => setNotesVisible(!state.notesVisible));
  }

  if (notesCloseBtn) {
    notesCloseBtn.addEventListener('click', () => setNotesVisible(false));
  }

  document.addEventListener('keydown', (e) => handleGlobalShortcut(e, 'parent'));

  window.addEventListener('hashchange', () => {
    const next = getTabFromHash();
    if (next !== state.activeTab) {
      switchTab(next, { updateHash: false });
    }
  });

  window.addEventListener('pagehide', unloadMotionFrame);

  bindIframeKeyBridge(ebookFrame);
  bindIframeKeyBridge(motionFrame);

  // ---------- Initialize ----------
  buildSlideDots();
  goToSlide(1);
  setNotesVisible(false);
  preloadSlides();
  loadSpeakerNotes();

  const initialTab = getTabFromHash();
  switchTab(initialTab, { updateHash: false });
})();
