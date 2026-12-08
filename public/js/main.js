/* ==========================================================
   INTERFACE STUDIOS — shared script
   Reveals, tunnel page transition, WhatsApp form.
   No outside libraries. Sections 1 to your WhatsApp form are your
   original code; the "new features" are at the bottom.
   ========================================================== */
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const WA_NUMBER = '27677922627';           // your WhatsApp number, international format
  const arriving = root.classList.contains('arrive');

  /* Scrolling is native (fastest and smoothest on every device). */

  /* ---------- header, progress bar, scroll-scrub steps ---------- */
  const header = $('#header'), bar = $('.progress');
  const scrubs = $$('[data-scrub]');
  scrubs.forEach(b => { b._steps = $$('.step', b); });
  let lastY = 0, menuOpen = false, ticking = false;

  function onScroll() {
    ticking = false;
    const y = window.scrollY, vh = innerHeight;
    header.classList.toggle('solid', y > 30);
    const dy = y - lastY;
    if (!menuOpen && Math.abs(dy) > 6) { header.classList.toggle('hide', dy > 0 && y > 420); lastY = y; }
    const max = root.scrollHeight - vh;
    if (bar && max > 0) bar.style.transform = `scaleX(${Math.min(y / max, 1)})`;
    scrubs.forEach(box => {
      const r = box.getBoundingClientRect();
      if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
      const p =Math.min(Math.max((vh * 0.62 - r.top) / r.height, 0), 1);
      box.style.setProperty('--p', p.toFixed(3));
      box._steps.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < vh * 0.62));
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
    d.body.classList.toggle('menu-open', open);
    header.classList.remove('hide');
  }
  burger && burger.addEventListener('click', () => setMenu(!menuOpen));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* ---------- split headlines into words ---------- */
  function splitNode(node, cls, st) {
    const out = d.createDocumentFragment();
    node.childNodes.forEach(ch => {
      if (ch.nodeType === 3) {
        ch.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { out.appendChild(d.createTextNode(' ')); return; }
          const w = d.createElement('span'); w.className = 'w';
          const wi = d.createElement('span'); wi.className = 'wi' + (cls ? ' ' + cls : '');
          wi.style.setProperty('--i', st.i++); wi.textContent = tok;
          w.appendChild(wi); out.appendChild(w);
        });
      } else if (ch.nodeType === 1) {
        if (ch.tagName === 'BR') out.appendChild(ch.cloneNode());
        else out.appendChild(splitNode(ch, ((cls ? cls + ' ' : '') + ch.className).trim(), st));
      }
    });
    return out;
  }
  $$('[data-split]').forEach(el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.replaceChildren(splitNode(el, '', { i: 0 }));
  });

  /* ---------- text shuffle for small labels ---------- */
  function scramble(el) {
    if (reduce) return;
    const final = el.textContent, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#', total = 20;
    let f = 0;
    const id = setInterval(() => {
      f++;
      el.textContent = [...final].map((c, i) => (c === ' ' || i < (f / total) * final.length) ? c : chars[Math.random() * chars.length | 0]).join('');
      if (f >= total) { clearInterval(id); el.textContent = final; }
    }, 34);
  }

  /* ---------- reveal on scroll ---------- */
  function startObservers() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-scramble')) scramble(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal,[data-split],[data-scramble]').forEach(el => io.observe(el));
  }

  /* ---------- tunnel page transition ---------- */
  function release() {
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('arrive')));
  }
  if (arriving) { release(); setTimeout(startObservers, 520); } else startObservers();
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving', 'arrive'); });

  const prefetched = new Set();
  function prefetch(a) {
    const href = a.getAttribute('href');
    if (prefetched.has(href)) return;
    prefetched.add(href);
    const l = d.createElement('link'); l.rel = 'prefetch'; l.href = href; d.head.appendChild(l);
  }
  $$('a[data-t]').forEach(a => {
    a.addEventListener('mouseenter', () => prefetch(a), { passive: true });
    a.addEventListener('touchstart', () => prefetch(a), { passive: true });
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) { setMenu(false); if (!url.hash) e.preventDefault(); return; }
      if (reduce) return;
      e.preventDefault();
      if (menuOpen) { menuOpen = false; nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); d.body.classList.remove('menu-open'); }
      try { sessionStorage.setItem('tr', '1'); } catch (_) {}
      root.classList.add('leaving');
      setTimeout(() => { location.href = href; }, 700);
    });
  });

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--tx', (e.clientX - r.left - r.width / 2) * 0.25 + 'px');
        el.style.setProperty('--ty', (e.clientY - r.top - r.height / 2) * 0.35 + 'px');
      });
      el.addEventListener('mouseleave', () => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); });
    });

    /* card spotlight */
    d.addEventListener('pointermove', e => {
      const g = e.target.closest && e.target.closest('.glass');
      if (!g) return;
      const r = g.getBoundingClientRect();
      g.style.setProperty('--mx', e.clientX - r.left + 'px');
      g.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });

    /* cursor glow that follows the mouse */
    const spot = $('.spot');
    if (spot) {
      let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, running = false;
      function step() {
        x += (tx - x) * 0.14; y += (ty - y) * 0.14;
        spot.style.transform = `translate3d(${x}px,${y}px,0)`;
        if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(step);
        else running = false;
      }
      addEventListener('pointermove', e => {
        tx = e.clientX; ty = e.clientY; spot.classList.add('on');
        if (!running) { running = true; requestAnimationFrame(step); }
      }, { passive: true });
    }

    /* hero mockup tilt */
    const hv = $('.hero-visual');
    if (hv) {
      hv.addEventListener('pointermove', e => {
        const r = hv.getBoundingClientRect();
        hv.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg');
        hv.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -8 + 'deg');
      });
      hv.addEventListener('pointerleave', () => { hv.style.setProperty('--ry', '0deg'); hv.style.setProperty('--rx', '0deg'); });
    }
  }

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- contact form -> WhatsApp ---------- */
  const form = $('#enquiry');
  if (form) {
    // "Enquire" buttons on the Services page pre-select the service
    const picks = { 'website-design': 'Website Design', 'website-redesign': 'Website Redesign', 'landing-pages': 'Landing Page',
      'hosting-management': 'Hosting & Management', 'online-presence': 'Online Presence Set-up', 'digital-solutions': 'Digital Solutions' };
    const wanted = picks[new URLSearchParams(location.search).get('service')];
    if (wanted) form.elements['service'].value = wanted;
    const note = $('#form-note');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
      const name = g('name'), service = g('service'), message = g('message');
      if (!name || !service || !message) {
        note.className = 'form-note err';
        note.textContent = 'Please add your name, the service you need and a few details about your project.';
        (!name ? form.elements['name'] : !service ? form.elements['service'] : form.elements['message']).focus();
        return;
      }
      const lines = ["Hi Interface Studios! 👋", "I'd like to make an enquiry.", ''];
      lines.push('*Name:* ' + name);
      if (g('business')) lines.push('*Business:* ' + g('business'));
      if (g('email')) lines.push('*Email:* ' + g('email'));
      lines.push('*Service:* ' + service, '', '*About the project:*', message);
      const byEmail = e.submitter && e.submitter.value === 'email';   // which button was pressed
      const url = byEmail
        ? 'mailto:interfacestudios.za@gmail.com?subject=' + encodeURIComponent('Website enquiry from ' + name) + '&body=' + encodeURIComponent(lines.join('\n').replace(/\*/g, ''))
        : 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      if (window.gtag) window.gtag('event', 'generate_lead', { method: byEmail ? 'email' : 'whatsapp' });
      note.className = 'form-note ok';
      note.innerHTML = (byEmail ? 'Opening your email app' : 'Opening WhatsApp') + '… tap <strong>Send</strong> to deliver your enquiry. Nothing happened? <a href="' + url.replace(/"/g, '%22') + '" target="_blank" rel="noopener">Tap here</a>.';
      if (byEmail) location.href = url;
      else window.open(url, '_blank', 'noopener');
    });
  }
  /* ==========================================================
     NEW FEATURES
     ========================================================== */

  /* Project window: change design every 3.8 seconds */
  const sets = $$('.screens').map(s => $$('img', s));
  const label = $('[data-slide-name]');
  if (sets.length) {
    const names = label.dataset.names.split('|');
    const load = img => { if (img && img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
    let i = 0;
    addEventListener('load', () => sets.forEach(s => load(s[1])));
    if (!reduce) setInterval(() => {
      if (d.hidden) return;
      const next = (i + 1) % names.length;
      sets.forEach(s => { load(s[next]); load(s[(next + 1) % names.length]); s[i].classList.remove('on'); s[next].classList.add('on'); });
      label.textContent = names[next];
      i = next;
    }, 3800);
  }

  /* Phones: whatever is in the middle of the screen lights up */
  if (!fine && !reduce) {
    const middle = new IntersectionObserver(list => list.forEach(x => x.target.classList.toggle('lit', x.isIntersecting)),
      { rootMargin: '-38% 0px -38% 0px' });
    $$('.card:not(.form), .contact-link, .foot-tile, .service').filter(el => !el.querySelector('form')).forEach(el => middle.observe(el));

    // the project window tilts as you scroll
    const hv = $('.hero-visual');
    if (hv) addEventListener('scroll', () => {
      const p = Math.min(scrollY / innerHeight, 1);
      hv.style.setProperty('--ry', p * 18 + 'deg');
      hv.style.setProperty('--rx', p * -8 + 'deg');
    }, { passive: true });

    // a small ring where you tap
    d.addEventListener('click', e => {
      if (!e.clientX && !e.clientY) return;
      const r = d.createElement('i');
      r.className = 'ripple';
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      d.body.appendChild(r);
      setTimeout(() => r.remove(), 550);
    });
  }

  /* Work page: category buttons */
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    $$('.work').forEach(card => {
      card.hidden = btn.dataset.filter !== 'all' && card.dataset.group !== btn.dataset.filter;
      card.classList.add('in');
    });
  }));

  /* Work page: a card with a data-link becomes clickable */
  $$('.work[data-link]').forEach(card => {
    if (!card.dataset.link) return;
    const a = d.createElement('a');
    a.className = 'cover'; a.href = card.dataset.link; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'Open the ' + $('h3', card).textContent + ' website');
    card.appendChild(a);
  });

  /* Google Analytics: only after the visitor accepts (POPIA friendly) */
  const gaId = window.SITE && window.SITE.analyticsId;
  if (gaId) {
    const memory = {
      get: () => { try { return localStorage.getItem('consent'); } catch (_) { return null; } },
      set: v => { try { localStorage.setItem('consent', v); } catch (_) {} }
    };
    const start = () => {
      if (window.gtag) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId);
      const s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
      d.head.appendChild(s);
    };
    const ask = () => {
      if ($('.consent')) return;
      const box = d.createElement('div'); box.className = 'consent';
      box.innerHTML = '<p>May we use Google Analytics cookies to see which pages are useful?</p><div class="btn-row"><button class="btn btn-primary btn-sm" data-yes>Accept</button><button class="btn btn-ghost btn-sm" data-no>Decline</button></div>';
      box.addEventListener('click', e => {
        if (e.target.closest('[data-yes]')) { memory.set('yes'); box.remove(); start(); }
        if (e.target.closest('[data-no]')) { memory.set('no'); box.remove(); if (window.gtag) location.reload(); }
      });
      d.body.appendChild(box);
    };
    if (memory.get() === 'yes') start(); else if (!memory.get()) ask();
    $$('[data-cookie-settings]').forEach(b => { b.hidden = false; b.addEventListener('click', ask); });
    d.addEventListener('click', e => {
      const a = e.target.closest('a[href^="https://wa.me"], a[href^="mailto:"]');
      if (a && window.gtag) window.gtag('event', 'contact_click', { method: a.href.startsWith('mailto') ? 'email' : 'whatsapp' });
    });
  }
})();
