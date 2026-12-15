/* =========================================================
   JAA & AALIY — WEDDING INVITATION
   GSAP + ScrollTrigger + Lenis · vanilla JS
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     CONFIG
  --------------------------------------------------------- */
  const WEDDING_DATE = new Date('2028-07-18T10:30:00+05:30'); // 18 July 2028, 10:30 IST
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const hasGSAP = typeof window.gsap !== 'undefined';

  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  document.documentElement.classList.add('js');
  $('#year').textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     1. SMOOTH SCROLL (Lenis)
  --------------------------------------------------------- */
  let lenis = null;
  if (!RM && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6
    });
    if (hasGSAP && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }

  const scrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -10 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const el = $(href);
    if (!el) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) closeMenu();
    setTimeout(() => scrollTo(el), document.body.classList.contains('menu-open') ? 380 : 0);
  });

  /* ---------------------------------------------------------
     2. SCROLL PROGRESS + NAV
  --------------------------------------------------------- */
  const nav = $('#nav');
  const bar = $('#progressBar');

  function onScrollUI() {
    const y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('is-stuck', y > 60);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, y / max) : 0;
    if (bar) bar.style.transform = 'scaleY(' + p + ')';
  }
  window.addEventListener('scroll', onScrollUI, { passive: true });
  onScrollUI();

  // active section dot
  const navLinks = $$('.nav__links a, .nav__rsvp');
  const watched = ['#story', '#wedding', '#moments', '#travel', '#registry', '#rsvp']
    .map((id) => $(id)).filter(Boolean);

  if ('IntersectionObserver' in window && watched.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = '#' + en.target.id;
          navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    watched.forEach((s) => io.observe(s));
  }

  /* ---------------------------------------------------------
     3. MOBILE MENU
  --------------------------------------------------------- */
  const menu = $('#mobileMenu');
  const menuBtn = $('#menuBtn');
  const menuClose = $('#menuClose');
  let menuOpen = false;

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    menu.hidden = false;
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    if (hasGSAP && !RM) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'power4.inOut' });
      gsap.to('.mmenu__link', { opacity: 1, y: 0, duration: .8, stagger: .07, delay: .3, ease: 'power3.out' });
      gsap.to('.mmenu__date', { opacity: 1, duration: .8, delay: .72, ease: 'power2.out' });
    } else {
      $$('.mmenu__link').forEach((l) => { l.style.opacity = 1; l.style.transform = 'none'; });
      $('.mmenu__date').style.opacity = 1;
    }
    setTimeout(() => menuClose.focus(), 420);
  }

  function closeMenu(cb) {
    if (!menuOpen) return;
    menuOpen = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
    const done = () => {
      menu.hidden = true;
      gsap && gsap.set('.mmenu__link', { clearProps: 'opacity,transform' });
      if (typeof cb === 'function') cb();
    };
    if (hasGSAP && !RM) {
      gsap.to($$('.mmenu__link'), { opacity: 0, y: 18, duration: .3, stagger: .03, ease: 'power2.in' });
      gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .6, delay: .12, ease: 'power4.inOut', onComplete: done });
    } else done();
    menuBtn.focus();
  }

  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  menuClose.addEventListener('click', () => closeMenu());
  $$('.mmenu__link').forEach((l) => l.addEventListener('click', (e) => {
    const href = l.getAttribute('href');
    if (href && href.charAt(0) === '#') {
      e.preventDefault();
      closeMenu(() => scrollTo(href));
    } else {
      closeMenu();
    }
  }));

  /* ---------------------------------------------------------
     3b. PAGE CURTAIN — smooth transition to subpages
  --------------------------------------------------------- */
  function initCurtain() {
    const pc = $('#pc');
    if (!pc) return;
    if (!pc.classList.contains('is-open')) {
      requestAnimationFrame(() => requestAnimationFrame(() => pc.classList.add('is-open')));
    }
    let busy = false;
    document.addEventListener('click', (e) => {
      if (busy) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || !/\.html([#?].*)?$/.test(href)) return;
      try {
        const url = new URL(href, location.href);
        if (url.pathname === location.pathname && url.search === location.search && url.hash === location.hash) return;
      } catch (err) { return; }
      e.preventDefault();
      busy = true;
      pc.classList.remove('is-open');
      const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => { location.href = href; }, rm ? 30 : 800);
    });
  }

  /* ---------------------------------------------------------
     4. BOTANICAL STROKE DRAW HELPERS
  --------------------------------------------------------- */
  function prepDraw(svg) {
    if (!svg) return [];
    return $$('path', svg).map((p) => {
      let len = 0;
      try { len = p.getTotalLength(); } catch (e) { len = 400; }
      if (!len || !isFinite(len)) len = 400;
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      return p;
    });
  }

  function drawIn(svg, opts) {
    if (!hasGSAP || !svg) return;
    const paths = prepDraw(svg);
    gsap.to(paths, Object.assign({
      strokeDashoffset: 0,
      duration: 1.4,
      ease: 'power2.inOut',
      stagger: 0.05
    }, opts || {}));
  }

  /* ---------------------------------------------------------
     5. PRELOADER → HERO
  --------------------------------------------------------- */
  const pre = $('#preloader');
  const body = document.body;

  function heroIn() {
    if (!hasGSAP || RM) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    gsap.set('#heroFrame', { clipPath: 'polygon(47% 53%, 53% 47%, 53% 53%, 47% 47%)' });
    gsap.set('#heroFrame img', { scale: 1.16 });

    tl.from('#heroMono', { opacity: 0, y: 16, duration: .9 })
      .from('#heroEyebrow', { opacity: 0, y: 18, duration: .9 }, '-=.55')
      .from('.hero__title .line-inner', { yPercent: 115, duration: 1.15, stagger: .12 }, '-=.6')
      .from('#heroAmp', { opacity: 0, scale: .7, duration: .9 }, '-=.85')
      .from('#heroScript', { opacity: 0, x: -18, duration: 1 }, '-=.7')
      .to('#heroFrame', { clipPath: 'polygon(2% 1%, 99% 0%, 100% 98%, 1% 100%)', duration: 1.5, ease: 'power4.inOut' }, '-=1.15')
      .to('#heroFrame img', { scale: 1.06, duration: 2, ease: 'power2.out' }, '<')
      .from('#heroBotanical', { opacity: 0, duration: .8 }, '-=1')
      .add(() => drawIn($('#heroBotanical'), { duration: 1.3 }), '-=1.05')
      .from('.hero__figcap', { opacity: 0, y: 14, duration: .9 }, '-=1')
      .from('#heroStack .hero__stack-num', { opacity: 0, y: 14, duration: .7, stagger: .1 }, '-=.9')
      .from('#heroStack .hero__stack-rule', { scaleX: 0, duration: .5, stagger: .08 }, '-=.7')
      .from('#heroStack .hero__stack-std', { opacity: 0, duration: .7 }, '-=.4')
      .from('#heroMeta', { opacity: 0, y: 12, duration: .8 }, '-=.8')
      .from('#heroCta', { opacity: 0, y: 16, duration: .9 }, '-=.6')
      .from('.hero__scroll', { opacity: 0, duration: .8 }, '-=.5');
  }

  function finishIntro() {
    body.classList.remove('is-loading');
    if (lenis) lenis.start();
    heroIn();
    if (hasGSAP && window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 300);
  }

  function runPreloader() {
    if (!pre) return finishIntro();
    if (!hasGSAP || RM) {
      pre.classList.add('is-done');
      finishIntro();
      return;
    }
    const orn = $('#preOrn');
    const tl = gsap.timeline({ onComplete: finishIntro });
    tl.from('#preInitials', { opacity: 0, y: 22, duration: .8, ease: 'power3.out' })
      .to('#preRule', { width: 170, duration: .7, ease: 'power2.inOut' }, '-=.45')
      .from('#preNames', { opacity: 0, y: 14, duration: .7 }, '-=.4')
      .from('#preDate', { opacity: 0, y: 10, duration: .6 }, '-=.45')
      .add(() => drawIn(orn, { duration: .9, delay: .05 }), '-=.35')
      .to('#preloaderContent', { opacity: 0, y: -14, duration: .5, ease: 'power2.in' }, '+=.35')
      .to('.preloader__panel--top', { yPercent: -101, duration: 1.05, ease: 'power4.inOut' }, '-=.15')
      .to('.preloader__panel--bottom', { yPercent: 101, duration: 1.05, ease: 'power4.inOut' }, '<')
      .add(() => pre.classList.add('is-done'));
  }

  /* ---------------------------------------------------------
     6. HERO MOUSE PARALLAX (desktop only)
  --------------------------------------------------------- */
  function heroParallax() {
    if (RM || !FINE || !hasGSAP) return;
    const hero = $('.hero');
    const frame = $('#heroFrame');
    const orn = $('#heroBotanical');
    const stack = $('#heroStack');
    if (!hero) return;

    const xF = gsap.quickTo(frame, 'x', { duration: .9, ease: 'power3.out' });
    const yF = gsap.quickTo(frame, 'y', { duration: .9, ease: 'power3.out' });
    const xO = gsap.quickTo(orn, 'x', { duration: 1.1, ease: 'power3.out' });
    const yO = gsap.quickTo(orn, 'y', { duration: 1.1, ease: 'power3.out' });
    const xS = gsap.quickTo(stack, 'x', { duration: 1, ease: 'power3.out' });
    const yS = gsap.quickTo(stack, 'y', { duration: 1, ease: 'power3.out' });

    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - .5) * 2;
      const ny = ((e.clientY - r.top) / r.height - .5) * 2;
      xF(nx * 3); yF(ny * 3);
      xO(nx * -4); yO(ny * -4);
      xS(nx * 2); yS(ny * 2);
    });
    hero.addEventListener('mouseleave', () => {
      xF(0); yF(0); xO(0); yO(0); xS(0); yS(0);
    });
  }

  /* ---------------------------------------------------------
     7. GENERIC SCROLL REVEALS
  --------------------------------------------------------- */
  function initReveals() {
    if (!hasGSAP || !window.ScrollTrigger || RM) return;

    // heading line masks
    $$('.line-mask').forEach((mask) => {
      const inner = $('.line-inner', mask);
      if (!inner || mask.closest('.hero__title')) return;
      gsap.from(inner, {
        yPercent: 115, duration: 1.05, ease: 'power3.out',
        scrollTrigger: { trigger: mask, start: 'top 88%', once: true }
      });
    });

    // small copy fades
    $$('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 26, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    // scripts — gentle horizontal reveal
    $$('.sec-sub.script, .hero__script').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.from(el, {
        opacity: 0, x: -22, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    // botanical ornaments that draw
    $$('[data-draw]').forEach((svg) => {
      prepDraw(svg);
      gsap.to($$('path', svg), {
        strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .06,
        scrollTrigger: { trigger: svg, start: 'top 92%', once: true }
      });
    });
  }

  /* ---------------------------------------------------------
     8. COUPLE PORTRAITS + COUNTDOWN
  --------------------------------------------------------- */
  function initCouple() {
    if (!hasGSAP || !window.ScrollTrigger) return;

    if (!RM) {
      const portraits = $$('[data-portrait]');
      portraits.forEach((p, i) => {
        const fromLeft = p.classList.contains('portrait--left');
        gsap.from(p, {
          opacity: 0,
          x: fromLeft ? -60 : 60,
          clipPath: 'inset(0 50% 0 50%)',
          duration: 1.4,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.couple__grid', start: 'top 78%', once: true },
          delay: i * .12
        });
      });

      gsap.from('#coupleAmp', {
        opacity: 0, scale: .8, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: '.couple__grid', start: 'top 75%', once: true }
      });

      // very subtle portrait parallax
      $$('.portrait__oval img').forEach((img, i) => {
        gsap.to(img, {
          yPercent: i === 0 ? -4 : -6,
          ease: 'none',
          scrollTrigger: { trigger: '.couple__grid', start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });
    }

    // countdown entrance
    gsap.from('.cd', {
      opacity: 0, y: RM ? 0 : 26, duration: .9, stagger: .09, ease: 'power3.out',
      scrollTrigger: { trigger: '#countdown', start: 'top 85%', once: true }
    });
    if (!RM) {
      gsap.from('#calIcon', {
        opacity: 0, y: 14, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: '#countdown', start: 'top 88%', once: true },
        onComplete: () => drawIn($('#calIcon'), { duration: 1.1 })
      });
    }
  }

  function initCountdown() {
    const nums = {
      days: $('[data-cd="days"]'),
      hours: $('[data-cd="hours"]'),
      minutes: $('[data-cd="minutes"]'),
      seconds: $('[data-cd="seconds"]')
    };
    const grid = $('#countdownGrid');
    const done = $('#countdownDone');
    if (!nums.days) return;

    function tick() {
      const diff = WEDDING_DATE.getTime() - Date.now();
      if (diff <= 0) {
        // never show negative values — the day has arrived
        nums.days.textContent = '00';
        nums.hours.textContent = '00';
        nums.minutes.textContent = '00';
        nums.seconds.textContent = '00';
        done.hidden = false;
        return false;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      nums.days.textContent = String(d);
      nums.hours.textContent = pad(h);
      nums.minutes.textContent = pad(m);
      nums.seconds.textContent = pad(s);
      return true;
    }
    if (tick()) setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------
     9. WEDDING DAY EVENTS
  --------------------------------------------------------- */
  function initEvents() {
    if (!hasGSAP || !window.ScrollTrigger) return;

    $$('[data-event]').forEach((ev) => {
      const dir = ev.classList.contains('event--left') ? -1 : 1;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ev, start: 'top 82%', once: true }
      });
      tl.from($('.event__title', ev), { opacity: 0, y: RM ? 0 : 24, duration: .9, ease: 'power3.out' })
        .from($$('.event__cell', ev), {
          opacity: 0, x: RM ? 0 : 30 * dir, duration: .9, stagger: .1, ease: 'power3.out'
        }, '-=.5')
        .from($$('.event__actions .btn', ev), {
          opacity: 0, y: 14, duration: .7, stagger: .1, ease: 'power3.out'
        }, '-=.4');
    });

    $$('[data-rule]').forEach((r) => {
      gsap.from(r, {
        scaleX: 0, duration: 1.3, ease: 'power3.inOut',
        scrollTrigger: { trigger: r, start: 'top 88%', once: true }
      });
    });
  }

  function icsEscape(t) { return t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }

  function downloadICS(kind) {
    const data = kind === 'ceremony'
      ? {
          title: 'Jamal weds Aaliy — Ceremony',
          start: '20280718T050000Z', end: '20280718T073000Z',
          loc: 'The Grand Hall, 123 Celebration Avenue, Chennai, India',
          desc: 'Wedding ceremony of Jamal weds Aaliy.'
        }
      : {
          title: 'Jamal weds Aaliy — Reception',
          start: '20280718T130000Z', end: '20280718T180000Z',
          loc: 'The Garden Villa, 42 Orchard Crescent, Chennai, India',
          desc: 'Wedding reception of Jamal weds Aaliy.'
        };

    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jamal weds Aaliy//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:' + kind + '-jamal-aaliy@wedding',
      'DTSTAMP:20280101T000000Z',
      'DTSTART:' + data.start,
      'DTEND:' + data.end,
      'SUMMARY:' + icsEscape(data.title),
      'LOCATION:' + icsEscape(data.loc),
      'DESCRIPTION:' + icsEscape(data.desc),
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jamal-aaliy-' + kind + '.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ics]');
    if (b) downloadICS(b.getAttribute('data-ics'));
  });

  /* ---------------------------------------------------------
     10. VIDEO MODAL
  --------------------------------------------------------- */
  const vm = $('#videoModal');
  const vmVideo = $('#vmVideo');
  let vmLastFocus = null;

  function openVM() {
    vmLastFocus = document.activeElement;
    vm.hidden = false;
    requestAnimationFrame(() => vm.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    setTimeout(() => $('#vmClose').focus(), 300);
  }
  function closeVM() {
    vm.classList.remove('is-open');
    try { vmVideo.pause(); } catch (e) {}
    setTimeout(() => {
      vm.hidden = true;
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      if (vmLastFocus) vmLastFocus.focus();
    }, 480);
  }
  $('#watchLive').addEventListener('click', openVM);
  $('#liveThumb').addEventListener('click', openVM);
  $('#vmClose').addEventListener('click', closeVM);
  $('[data-vm-close]').addEventListener('click', closeVM);

  /* ---------------------------------------------------------
     11. MOMENTS GALLERY — reveal, cursor, lightbox
  --------------------------------------------------------- */
  function initGallery() {
    if (!hasGSAP || !window.ScrollTrigger) return;
    const bg = $('.moments__bg');
    const items = $$('.g-item');

    if (!RM && bg) {
      gsap.set(bg, { scaleY: 0, transformOrigin: 'bottom' });
      gsap.to(bg, {
        scaleY: 1, duration: 1.3, ease: 'power4.inOut',
        scrollTrigger: { trigger: '.moments', start: 'top 85%', once: true }
      });
    }

    const clips = {
      bottom: 'inset(100% 0% 0% 0%)',
      top: 'inset(0% 0% 100% 0%)',
      left: 'inset(0% 100% 0% 0%)',
      right: 'inset(0% 0% 0% 100%)'
    };

    items.forEach((it, i) => {
      if (RM) return;
      const type = it.getAttribute('data-clip');
      const from = type === 'scale'
        ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 0, scale: 1.14 }
        : { clipPath: clips[type] || clips.bottom, opacity: 1, scale: 1 };
      gsap.from(it, Object.assign(from, {
        duration: 1.35,
        ease: 'power4.inOut',
        delay: (i % 3) * .1,
        scrollTrigger: { trigger: it, start: 'top 88%', once: true }
      }));
    });
  }

  // custom "View" cursor
  function initCursor() {
    const cur = $('#cursor');
    if (!cur || RM || !FINE) return;
    let raf = null, x = 0, y = 0;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        cur.style.left = x + 'px';
        cur.style.top = y + 'px';
        raf = null;
      });
    };
    document.addEventListener('mousemove', move, { passive: true });
    $$('.g-item').forEach((g) => {
      g.addEventListener('mouseenter', () => { cur.classList.add('is-on', 'is-hot'); });
      g.addEventListener('mouseleave', () => { cur.classList.remove('is-on', 'is-hot'); });
    });
  }

  // lightbox with FLIP + keyboard + swipe
  function initLightbox() {
    const lb = $('#lightbox');
    const lbImg = $('#lbImg');
    const items = $$('.g-item');
    if (!items.length) return;
    let idx = 0;
    let lastFocus = null;
    let srcRect = null;
    let animating = false;

    $('#lbTotal').textContent = pad(items.length);

    function show(i, origin) {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      const img = $('img', it);
      $('#lbIndex').textContent = pad(idx + 1);
      $('#lbCap').textContent = it.getAttribute('data-cap') || '';
      lbImg.alt = img.alt || '';
      srcRect = it.getBoundingClientRect();

      const run = () => {
        if (!hasGSAP || RM || !origin) { animating = false; return; }
        const last = lbImg.getBoundingClientRect();
        if (!last.width) { animating = false; return; }
        const sx = srcRect.width / last.width;
        const sy = srcRect.height / last.height;
        gsap.fromTo(lbImg,
          { x: srcRect.left - last.left, y: srcRect.top - last.top, scaleX: sx, scaleY: sy, opacity: .45, transformOrigin: 'top left' },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: .7, ease: 'power3.out', onComplete: () => { animating = false; } });
      };

      const want = img.currentSrc || img.src;
      if (want && lbImg.getAttribute('src') === want) {
        if (lbImg.complete) run(); else lbImg.onload = run;
      } else {
        lbImg.onload = run;
        lbImg.src = want;
      }
      animating = true;
      setTimeout(() => { animating = false; }, 900);
    }

    function open(i, origin) {
      lastFocus = document.activeElement;
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      show(i, origin);
      setTimeout(() => $('#lbClose').focus(), 320);
    }

    function close() {
      const it = items[idx];
      const back = () => {
        lb.classList.remove('is-open');
        setTimeout(() => {
          lb.hidden = true;
          lbImg.removeAttribute('src');
          document.body.style.overflow = '';
          if (lenis) lenis.start();
          if (lastFocus) lastFocus.focus();
        }, 420);
      };
      if (hasGSAP && !RM && it) {
        const r = it.getBoundingClientRect();
        const cur = lbImg.getBoundingClientRect();
        gsap.to(lbImg, {
          x: r.left - cur.left, y: r.top - cur.top,
          scaleX: r.width / cur.width, scaleY: r.height / cur.height,
          transformOrigin: 'top left', opacity: .3, duration: .55, ease: 'power3.in',
          onComplete: back
        });
        gsap.to('.lb__meta, .lb__nav, .lb__close', { opacity: 0, duration: .3 });
      } else back();
    }

    items.forEach((it, i) => it.addEventListener('click', () => open(i, true)));
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', () => show(idx - 1, false));
    $('#lbNext').addEventListener('click', () => show(idx + 1, false));

    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1, false);
      else if (e.key === 'ArrowRight') show(idx + 1, false);
      else if (e.key === 'Tab') {
        const f = $$('button', lb);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // swipe
    let tx = 0;
    lb.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 55) show(dx < 0 ? idx + 1 : idx - 1, false);
    }, { passive: true });

    // global escape also closes video modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !vm.hidden) closeVM();
    });
  }

  /* ---------------------------------------------------------
     12. QUOTE CARD + STORY TIMELINE
  --------------------------------------------------------- */
  function initQuote() {
    if (!hasGSAP || !window.ScrollTrigger || RM) return;
    gsap.from('#quoteCard', {
      y: 70, opacity: 0, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: '.quote', start: 'top 92%', once: true }
    });
  }

  function initTimeline() {
    if (!hasGSAP || !window.ScrollTrigger) return;
    const fill = $('#timelineFill');
    const entries = $$('.tl-entry');

    if (fill && !RM) {
      gsap.to(fill, {
        height: '100%', ease: 'none',
        scrollTrigger: { trigger: '#timeline', start: 'top 62%', end: 'bottom 70%', scrub: .6 }
      });
    } else if (fill) {
      fill.style.height = '100%';
    }

    entries.forEach((en) => {
      const dir = en.classList.contains('tl-entry--img-right') ? -1 : 1;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: en, start: 'top 74%', once: true },
        onComplete: () => en.classList.add('is-active')
      });
      if (RM) { en.classList.add('is-active'); return; }
      tl.from($('.tl-figure', en), {
        clipPath: dir < 0 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)',
        duration: 1.25, ease: 'power4.inOut'
      })
        .from($('.tl-index', en), { opacity: 0, duration: .6, ease: 'power2.out' }, '-=.6')
        .from($('.tl-date', en), { opacity: 0, y: 12, duration: .6 }, '-=.4')
        .from($('.tl-title', en), { opacity: 0, y: 26, duration: .85, ease: 'power3.out' }, '-=.35')
        .from($('.tl-desc', en), { opacity: 0, y: 18, duration: .8, ease: 'power3.out' }, '-=.55');
    });

    // keep active state while scrolling (for markers)
    if (!RM) {
      entries.forEach((en) => {
        ScrollTrigger.create({
          trigger: en, start: 'top 70%', end: 'bottom 40%',
          onEnter: () => en.classList.add('is-active'),
          onEnterBack: () => en.classList.add('is-active')
        });
      });
    }
  }

  /* ---------------------------------------------------------
     13. RSVP
  --------------------------------------------------------- */
  function initRSVP() {
    if (hasGSAP && window.ScrollTrigger && !RM) {
      gsap.fromTo('#rsvpImg', { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: '.rsvp', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
      gsap.from('.rsvp__inner > *', {
        opacity: 0, y: 26, duration: .9, stagger: .07, ease: 'power3.out',
        scrollTrigger: { trigger: '.rsvp__panel', start: 'top 78%', once: true }
      });
    }

    const form = $('#rsvpForm');
    const yes = $('#attendYes');
    const success = $('#formSuccess');
    if (!form) return;

    // conditional block — smooth height
    function collapse(el) {
      if (!el || el.classList.contains('is-hidden')) return;
      const h = el.scrollHeight;
      el.style.height = h + 'px';
      void el.offsetHeight;
      el.classList.add('is-hidden');
      el.style.height = '0px';
      $$('select, input, textarea', el).forEach((f) => { f.disabled = true; });
    }
    function expand(el) {
      if (!el || !el.classList.contains('is-hidden')) return;
      el.classList.remove('is-hidden');
      $$('select, input, textarea', el).forEach((f) => { f.disabled = false; });
      el.style.height = 'auto';
      const h = el.scrollHeight;
      el.style.height = '0px';
      void el.offsetHeight;
      el.style.height = h + 'px';
      const done = () => { el.style.height = 'auto'; el.removeEventListener('transitionend', done); };
      el.addEventListener('transitionend', done);
      setTimeout(done, 750);
    }

    // initial state: accepting by default, block open
    yes.style.height = 'auto';
    $$('select, input, textarea', yes).forEach((f) => { f.disabled = false; });

    const radios = $$('input[name="attend"]', form);
    radios.forEach((r) => r.addEventListener('change', () => {
      if (r.value === 'Regretfully Declines' && r.checked) collapse(yes);
      if (r.value === 'Happily Accepts' && r.checked) expand(yes);
    }));

    function setErr(name, msg) {
      const el = $('[data-err="' + name + '"]');
      if (el) el.textContent = msg || '';
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const name = $('#fullName').value.trim();
      const email = $('#email').value.trim();
      const attend = $('input[name="attend"]:checked', form);

      setErr('fullName', ''); setErr('email', ''); setErr('attend', '');

      if (name.length < 2) { setErr('fullName', 'Please tell us your name.'); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr('email', 'Please enter a valid email address.'); ok = false; }
      if (!attend) { setErr('attend', 'Please let us know if you can join us.'); ok = false; }

      if (!ok) {
        const firstErr = $('.field__err:not(:empty)');
        if (firstErr) {
          const f = firstErr.closest('.field');
          const input = f && $('input, textarea, select', f);
          if (input) input.focus();
        }
        if (hasGSAP && !RM) gsap.fromTo(form, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1,0.35)' });
        return;
      }

      if (hasGSAP && !RM) {
        gsap.to(form, {
          opacity: 0, y: -14, duration: .55, ease: 'power2.in',
          onComplete: () => {
            form.hidden = true;
            success.hidden = false;
            const paths = $('.orn', success);
            if (paths) drawIn(paths, { duration: 1.2 });
            gsap.from('.form-success__text', { opacity: 0, y: 18, duration: .9, ease: 'power3.out' });
            gsap.from('.form-success__sign', { opacity: 0, x: -14, duration: 1, delay: .25, ease: 'power3.out' });
          }
        });
      } else {
        form.hidden = true;
        success.hidden = false;
      }
    });
  }

  /* ---------------------------------------------------------
     14. TRAVEL / HOTELS / REGISTRY / PARTY
  --------------------------------------------------------- */
  function initSections() {
    if (!hasGSAP || !window.ScrollTrigger || RM) return;

    $$('[data-tcol]').forEach((c, i) => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.travel__cols', start: 'top 80%', once: true }
      });
      tl.from(c, { opacity: 0, y: 30, duration: .9, delay: i * .12, ease: 'power3.out' })
        .from($('.tcol__rule', c), { scaleX: 0, transformOrigin: 'left center', duration: .9, ease: 'power3.inOut' }, '-=.7');
    });

    $$('[data-hotel]').forEach((h, i) => {
      const img = $('.hotel__media img', h);
      gsap.from(h, {
        opacity: 0, y: 34, duration: .95, delay: (i % 3) * .1, ease: 'power3.out',
        scrollTrigger: { trigger: '.hotels', start: 'top 82%', once: true }
      });
      if (img) {
        gsap.from(img, {
          clipPath: 'inset(0% 0% 100% 0%)', duration: 1.3, ease: 'power4.inOut', delay: (i % 3) * .1,
          scrollTrigger: { trigger: '.hotels', start: 'top 82%', once: true }
        });
      }
    });

    $$('[data-reg]').forEach((c, i) => {
      gsap.from(c, {
        opacity: 0, y: 28, duration: .9, delay: i * .1, ease: 'power3.out',
        scrollTrigger: { trigger: '.reg-grid', start: 'top 84%', once: true }
      });
    });

    $$('[data-member]').forEach((m, i) => {
      gsap.from(m, {
        opacity: 0, y: 26, duration: .9, delay: (i % 4) * .09, ease: 'power3.out',
        scrollTrigger: { trigger: '.party__grid', start: 'top 85%', once: true }
      });
    });
  }

  /* ---------------------------------------------------------
     15. COPY ADDRESS
  --------------------------------------------------------- */
  function initCopy() {
    const btn = $('#copyAddress');
    const addr = $('#giftAddress');
    if (!btn || !addr) return;
    let t = null;
    btn.addEventListener('click', async () => {
      const text = addr.innerText.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e2) {}
        document.body.removeChild(ta);
      }
      btn.textContent = 'Copied ✓';
      clearTimeout(t);
      t = setTimeout(() => { btn.textContent = 'Copy Address'; }, 2000);
    });
  }

  /* ---------------------------------------------------------
     16. FAQ ACCORDION (one open at a time)
  --------------------------------------------------------- */
  function initAccordion() {
    const acc = $('#faqAcc');
    if (!acc) return;
    const items = $$('.acc__item', acc);

    items.forEach((it) => {
      const btn = $('.acc__btn', it);
      const panel = $('.acc__panel', it);
      panel.hidden = false;
      panel.style.height = '0px';
      panel.style.overflow = 'hidden';

      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';

        items.forEach((other) => {
          if (other === it) return;
          const ob = $('.acc__btn', other);
          const op = $('.acc__panel', other);
          if (ob.getAttribute('aria-expanded') === 'true') {
            ob.setAttribute('aria-expanded', 'false');
            setH(op, 0);
          }
        });

        btn.setAttribute('aria-expanded', String(!open));
        setH(panel, open ? 0 : panel.scrollHeight);
      });
    });

    function setH(panel, target) {
      if (hasGSAP && !RM) {
        gsap.to(panel, { height: target, duration: .55, ease: 'power3.inOut', onComplete: () => {
          if (target !== 0) panel.style.height = 'auto';
        }});
      } else {
        panel.style.height = target === 0 ? '0px' : 'auto';
      }
    }

    window.addEventListener('resize', () => {
      items.forEach((it) => {
        const btn = $('.acc__btn', it);
        const panel = $('.acc__panel', it);
        if (btn.getAttribute('aria-expanded') === 'true') panel.style.height = 'auto';
      });
    });
  }

  /* ---------------------------------------------------------
     17. CLOSING SECTION
  --------------------------------------------------------- */
  function initClosing() {
    if (!hasGSAP || !window.ScrollTrigger || RM) return;
    const sec = $('.closing');

    gsap.fromTo('#closingImg', { scale: 1.12 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 1 }
    });

    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top 62%', once: true }
    });
    tl.from('#closingMono', { opacity: 0, y: 20, duration: 1, ease: 'power3.out' })
      .from('.closing__title .line-inner', { yPercent: 115, duration: 1.1, stagger: .12, ease: 'power3.out' }, '-=.6')
      .from('#closingDate', { opacity: 0, duration: .9 }, '-=.5')
      .add(() => drawIn($('#closingOrn'), { duration: 1.4 }), '-=.5');

    gsap.from('.closing__panel', {
      opacity: 0, y: 40, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: sec, start: 'top 72%', once: true }
    });
  }

  /* ---------------------------------------------------------
     18. FOOTER + VIDEO / MISC
  --------------------------------------------------------- */
  function initFooter() {
    if (!hasGSAP || !window.ScrollTrigger || RM) return;
    gsap.from('.footer__links a', {
      opacity: 0, y: 14, duration: .8, stagger: .06, ease: 'power3.out',
      scrollTrigger: { trigger: '.footer__links', start: 'top 92%', once: true }
    });
  }

  /* ---------------------------------------------------------
     BOOT
  --------------------------------------------------------- */
  function boot() {
    initCurtain();
    initCountdown();
    initReveals();
    initCouple();
    initEvents();
    initGallery();
    initCursor();
    initLightbox();
    initQuote();
    initTimeline();
    initRSVP();
    initSections();
    initCopy();
    initAccordion();
    initClosing();
    initFooter();
    heroParallax();

    // keyboard escape for menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) closeMenu();
    });

    // focus trap for mobile menu
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !menuOpen) return;
      const f = $$('a, button', menu).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    if (hasGSAP && window.ScrollTrigger) {
      window.addEventListener('load', () => ScrollTrigger.refresh());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { boot(); runPreloader(); });
  } else {
    boot();
    runPreloader();
  }

  // safety: never leave the page locked
  setTimeout(() => {
    if (body.classList.contains('is-loading')) {
      body.classList.remove('is-loading');
      const p = $('#preloader');
      if (p) p.classList.add('is-done');
      if (lenis) lenis.start();
    }
  }, 6000);
})();
