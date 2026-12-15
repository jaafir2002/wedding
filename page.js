/* =========================================================
   JAA & AALIY — SUBPAGE RUNTIME
   Curtain transitions · nav · menu · page features
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js');
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     1. PAGE CURTAIN — entry lift + exit cover navigation
  --------------------------------------------------------- */
  const pc = $('#pc');
  let curtainBusy = false;

  if (pc && !pc.classList.contains('is-open')) {
    requestAnimationFrame(() => requestAnimationFrame(() => pc.classList.add('is-open')));
  }

  function exitTo(href) {
    curtainBusy = true;
    if (pc) {
      pc.classList.remove('is-open');
      setTimeout(() => { location.href = href; }, RM ? 30 : 800);
    } else {
      location.href = href;
    }
  }

  document.addEventListener('click', (e) => {
    if (curtainBusy) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href) return;

    if (href.charAt(0) === '#') {
      if (href.length > 1) {
        let el = null;
        try { el = document.querySelector(href); } catch (err) { el = null; }
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', href);
        }
      }
      return;
    }

    if (!/\.html([#?].*)?$/.test(href)) return;
    try {
      const u = new URL(href, location.href);
      if (u.pathname === location.pathname && u.search === location.search && u.hash === location.hash) return;
    } catch (err) { return; }
    e.preventDefault();
    exitTo(href);
  });

  /* ---------------------------------------------------------
     2. STICKY NAV
  --------------------------------------------------------- */
  const nav = $('#nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-stuck', (window.scrollY || document.documentElement.scrollTop) > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     3. MOBILE MENU
  --------------------------------------------------------- */
  const menu = $('#mobileMenu');
  const menuBtn = $('#menuBtn');
  const menuClose = $('#menuClose');
  let menuOpen = false;

  function openMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true;
    menu.hidden = false;
    document.body.classList.add('menu-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    $$('.mmenu__link', menu).forEach((l) => { l.style.opacity = 1; l.style.transform = 'none'; });
    const md = $('.mmenu__date', menu);
    if (md) md.style.opacity = 1;
    setTimeout(() => { if (menuClose) menuClose.focus(); }, 380);
  }

  function closeMenu(cb) {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    menu.hidden = true;
    $$('.mmenu__link', menu).forEach((l) => { l.style.opacity = ''; l.style.transform = ''; });
    if (menuBtn) menuBtn.focus();
    if (typeof cb === 'function') cb();
  }

  if (menuBtn) menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  if (menuClose) menuClose.addEventListener('click', () => closeMenu());
  $$('.mmenu__link').forEach((l) => l.addEventListener('click', (e) => {
    const href = l.getAttribute('href');
    if (href && href.charAt(0) === '#') {
      e.preventDefault();
      closeMenu(() => {
        let el = null;
        try { el = document.querySelector(href); } catch (err) { el = null; }
        if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      });
    } else {
      closeMenu();
    }
  }));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  if (menu) {
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !menuOpen) return;
      const f = $$('a, button', menu).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------------------------------------------------------
     4. ICS — ADD TO CALENDAR (wedding.html)
  --------------------------------------------------------- */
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
     5. VIDEO MODAL (wedding.html)
  --------------------------------------------------------- */
  const vm = $('#videoModal');
  const vmVideo = $('#vmVideo');
  let vmLastFocus = null;

  function openVM() {
    if (!vm) return;
    vmLastFocus = document.activeElement;
    vm.hidden = false;
    requestAnimationFrame(() => vm.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const c = $('#vmClose'); if (c) c.focus(); }, 300);
  }
  function closeVM() {
    if (!vm || vm.hidden) return;
    vm.classList.remove('is-open');
    try { if (vmVideo) vmVideo.pause(); } catch (e) {}
    setTimeout(() => {
      vm.hidden = true;
      document.body.style.overflow = '';
      if (vmLastFocus) vmLastFocus.focus();
    }, RM ? 30 : 480);
  }
  const watchLive = $('#watchLive');
  const liveThumb = $('#liveThumb');
  const vmClose = $('#vmClose');
  const vmBackdrop = $('[data-vm-close]');
  if (watchLive) watchLive.addEventListener('click', openVM);
  if (liveThumb) liveThumb.addEventListener('click', openVM);
  if (vmClose) vmClose.addEventListener('click', closeVM);
  if (vmBackdrop) vmBackdrop.addEventListener('click', closeVM);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && vm && !vm.hidden) closeVM();
  });

  /* ---------------------------------------------------------
     6. LIGHTBOX (moments.html)
  --------------------------------------------------------- */
  const lb = $('#lightbox');
  if (lb) {
    const lbImg = $('#lbImg');
    const items = $$('.g-item');
    let idx = 0;
    let lastFocus = null;

    if (items.length) $('#lbTotal').textContent = String(items.length).padStart(2, '0');

    function show(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      const it = items[idx];
      const img = $('img', it);
      $('#lbIndex').textContent = String(idx + 1).padStart(2, '0');
      $('#lbCap').textContent = it.getAttribute('data-cap') || '';
      lbImg.alt = (img && img.alt) || '';
      lbImg.src = (img && (img.currentSrc || img.src)) || '';
    }

    function open(i) {
      lastFocus = document.activeElement;
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
      show(i);
      setTimeout(() => { const c = $('#lbClose'); if (c) c.focus(); }, 320);
    }

    function close() {
      lb.classList.remove('is-open');
      setTimeout(() => {
        lb.hidden = true;
        lbImg.removeAttribute('src');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
      }, RM ? 30 : 420);
    }

    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    const lbClose = $('#lbClose');
    const lbPrev = $('#lbPrev');
    const lbNext = $('#lbNext');
    if (lbClose) lbClose.addEventListener('click', close);
    if (lbPrev) lbPrev.addEventListener('click', () => show(idx - 1));
    if (lbNext) lbNext.addEventListener('click', () => show(idx + 1));

    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') {
        const f = $$('button', lb);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    let tx = 0;
    lb.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 55) show(dx < 0 ? idx + 1 : idx - 1);
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     7. COPY ADDRESS (registry.html)
  --------------------------------------------------------- */
  const copyBtn = $('#copyAddress');
  const giftAddress = $('#giftAddress');
  if (copyBtn && giftAddress) {
    let t = null;
    copyBtn.addEventListener('click', async () => {
      const text = giftAddress.innerText.trim();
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
      copyBtn.textContent = 'Copied ✓';
      clearTimeout(t);
      t = setTimeout(() => { copyBtn.textContent = 'Copy Address'; }, 2000);
    });
  }

  /* ---------------------------------------------------------
     8. RSVP FORM (rsvp.html)
  --------------------------------------------------------- */
  const form = $('#rsvpForm');
  if (form) {
    const yes = $('#attendYes');
    const success = $('#formSuccess');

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

    if (yes) {
      yes.style.height = 'auto';
      $$('select, input, textarea', yes).forEach((f) => { f.disabled = false; });
    }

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
        return;
      }

      form.hidden = true;
      if (success) success.hidden = false;
    });
  }
})();
