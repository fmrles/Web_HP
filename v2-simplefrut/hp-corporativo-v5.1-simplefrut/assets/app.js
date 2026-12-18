(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const nav = $('#nav'), menu = $('.menu');
  const current = document.body.dataset.page;
  const file = location.protocol === 'file:' || location.pathname.endsWith('.html') || (current === 'index' && location.pathname !== '/');
  const params = new URLSearchParams(location.search);
  const text = (es, en) => root.lang === 'en' ? en : es;

  function expand(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    expand(open);
    if (open) nav.querySelector('a').focus();
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) expand(false); });
  document.addEventListener('focusin', e => { if (!nav.contains(e.target) && !menu.contains(e.target)) expand(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      expand(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:74.99em)').addEventListener('change', () => expand(false));
  function activePage() {
    const target = location.hash === '#faq' && current === 'index' ? '/#faq' : current === 'index' ? '/' : '/' + current + '/';
    all('header a[data-route]').forEach(a => {
      if (a.dataset.route === target && !a.classList.contains('brand')) {
        a.setAttribute('aria-current', target === '/#faq' ? 'location' : 'page');
      } else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', activePage);
  activePage();

  // El menú permanece disponible al subir, al usar el teclado y al desplegarlo.
  const header = $('.top');
  let lastY = Math.max(0, scrollY);
  const showHeader = () => header.classList.remove('is-hidden');
  header.addEventListener('focusin', showHeader);
  window.addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
    if (y <= 90 || nav.classList.contains('open') || header.querySelector(':focus-visible')) {
      showHeader();
    } else if (Math.abs(y - lastY) < 7) {
      return;
    } else {
      header.classList.toggle('is-hidden', y > lastY);
    }
    lastY = y;
  }, {passive:true});

  const carouselInterval = 10000;
  function carousel(list, tabs, select) {
    const group = list.parentElement;
    const clients = group.classList.contains('logos');
    const viewport = clients ? group : list.closest('.console');
    if (!viewport) return;

    const panels = list.nextElementSibling;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let timer;

    function schedule() {
      clearTimeout(timer);
      const manual = motion.matches || group.matches(':focus-within');
      panels.setAttribute('aria-live', manual ? 'polite' : 'off');
      if (manual || !visible || document.hidden) return;
      timer = setTimeout(() => {
        const current = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
        const next = tabs[(current + 1) % tabs.length];
        if (clients) {
          // Al pasar a otra fila, el resaltado comienza en la primera columna.
          list.classList.toggle('advance', next.offsetLeft > tabs[current].offsetLeft);
        }
        select(next);
        schedule();
      }, carouselInterval);
    }

    group.addEventListener('focusin', schedule);
    group.addEventListener('focusout', () => queueMicrotask(schedule));
    list.addEventListener('click', () => {
      list.classList.remove('advance');
      schedule();
    });
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      schedule();
    }, {threshold: .35}).observe(viewport);
    schedule();
  }

  for (const list of all('[role="tablist"]')) {
    const tabs = Array.from(list.children);
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    function select(btn) {
        for (const tab of tabs) {
          const active = tab === btn;
          tab.tabIndex = active ? 0 : -1;
          tab.setAttribute('aria-selected', String(active));
          document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
        }
    }
    carousel(list, tabs, select);
    tabs.forEach((btn, i) => {
      btn.addEventListener('click', () => select(btn));
      btn.addEventListener('keydown', e => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        const keys = {ArrowRight: i+1, ArrowLeft: i-1, Home: 0, End: tabs.length-1};
        if (vertical || list.closest('.logos')) {
          const cols = vertical ? 1 : getComputedStyle(list).gridTemplateColumns.split(' ').length;
          keys.ArrowUp = i-cols;
          keys.ArrowDown = i+cols;
        }
        if (!Object.hasOwn(keys,e.key)) return;
        e.preventDefault();
        const next = tabs[(keys[e.key]+tabs.length)%tabs.length];
        next.focus();
        next.click();
      });
    });
  }

  const labels = all('[data-en]').map(node => [node, node.textContent]);
  const attrs = all('[data-label]').map(node => [node, node.getAttribute('aria-label')]);
  const meta = all('[data-alt]').map(node => [node, node.content]);
  const structured = $('script[type="application/ld+json"]');
  const canonical = $('link[rel="canonical"]');
  const base = canonical.href;
  const calendar = $('#day'), zone = $('#zone'), form = $('#request-form');
  const service = $('#service'), notes = $('#message');
  const en = () => root.lang === 'en';

  function language(lang) {
    if (root.lang !== lang) {
      for (const [node, value] of labels) node.textContent = lang === 'en' ? node.dataset.en : value;
    }
    root.lang = lang;
    for (const [node, value] of attrs) node.setAttribute('aria-label', text(value, node.dataset.label));
    for (const [node, value] of meta) node.content = text(value, node.dataset.alt);
    all('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    for (const a of all('a[data-route]')) {
      const url = new URL(a.dataset.route, base);
      if (en()) url.searchParams.set('lang','en');
      let path = url.pathname;
      if (file) path = (path.slice(1,-1) || 'index') + '.html';
      a.setAttribute('href',path + url.search + url.hash);
    }
    canonical.href = base + text('', '?lang=en');
    $('[property="og:url"]').content = canonical.href;
    $('[property="og:locale"]').content = text('es_CL','en_US');
    const data = JSON.parse(structured.textContent);
    const [company, page, faq] = data['@graph'];
    page.name = $('[property="og:title"]').content;
    page.description = $('meta[name="description"]').content;
    page.url = canonical.href;
    company.description = text('Ingeniería web corporativa y soporte Moodle con integración SENCE para empresas e instituciones educativas.','Web engineering and Moodle support with SENCE integration for companies and educational institutions.');
    if (faq) {
      faq.inLanguage = lang;
      faq['@id'] = canonical.href + '#faq';
      all('details').forEach((d,i) => {
        faq.mainEntity[i].name = d.querySelector('summary').textContent;
        faq.mainEntity[i].acceptedAnswer.text = d.querySelector('p').textContent;
      });
    }
    structured.textContent = JSON.stringify(data);
    if (form) {
      showService();
      if (calendar) updateHours();
      if (form.querySelector('[aria-invalid]')) validate();
      $('#feedback').textContent = '';
    }
  }
  all('[data-lang]').forEach(b => b.addEventListener('click', () => {
    const lang = b.dataset.lang;
    const url = new URL(location.href);
    if (lang === 'en') url.searchParams.set('lang',lang);
    else url.searchParams.delete('lang');
    try { history.replaceState(null,'',url); } catch {}
    try { localStorage.setItem('hp-mpa',lang); } catch {}
    language(lang);
  }));

  // Preserve explicit language in shared links, including when opened directly from disk.
  let preferred = 'es';
  try { preferred = localStorage.getItem('hp-mpa') || 'es'; } catch {}
  language((params.get('lang') || preferred) === 'en' ? 'en' : 'es');
  if (!form) return;
  const plans = ['Plan Lite','Plan Pro','Plan Enterprise & SENCE'];
  const plan = params.get('plan');
  if (notes && /^[012]$/.test(plan || '') && !notes.value) {
    service.selectedIndex = 4;
    notes.value = plans[Number(plan)] + ' — ';
  }
  function showService() {
    const note = $('#full-service');
    if (!matchMedia('(max-width:48em)').matches) {
      note.textContent = '';
      return;
    }
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    probe.style.font = getComputedStyle(service).font;
    probe.textContent = service.value;
    note.parentElement.append(probe);
    note.textContent = probe.offsetWidth > service.clientWidth - 52 ? service.value : '';
    probe.remove();
  }
  service.addEventListener('change',showService);
  new ResizeObserver(showService).observe(service);
  document.fonts.ready.then(showService);
  showService();
  // Each radio stores a UTC instant. Regional labels follow the date's time zone rules.
  function updateHours() {
    const now = new Date();
    const iso = date => new Intl.DateTimeFormat('sv-SE',{timeZone:zone.value,day:'2-digit',month:'2-digit',year:'numeric'}).format(date);
    calendar.min = iso(now);
    if (!calendar.dataset.ready) {
      if (!calendar.value) calendar.value = iso(new Date(now.getTime()+86400000));
      calendar.dataset.ready = 'true';
    }
    const slots = $('#slots'), previous = $('#slots input:checked')?.value;
    const formatter = new Intl.DateTimeFormat('en-GB',{timeZone:zone.value,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const fragment = document.createDocumentFragment();
    if (calendar.validity.valid) {
      for (const time of ['13:00','14:00','15:00','16:00','17:00','18:00']) {
        const instant = new Date(calendar.value + 'T' + time + 'Z');
        if (!(instant > now)) continue;
        const label = document.createElement('label');
        const input = document.createElement('input'), span = document.createElement('span');
        input.id = label.htmlFor = 'slot-'+time.slice(0,2);
        input.type = 'radio';
        input.name = 'slot';
        input.value = time;
        input.required = true;
        input.checked = previous === time;
        span.textContent = formatter.format(instant);
        label.append(input,span);
        fragment.append(label);
      }
    }
    slots.replaceChildren(fragment);
    const available = slots.children.length;
    $('#slot-note').textContent = !calendar.validity.valid ? '' : available
      ? text('Horarios en ', 'Times in ') + zone.options[zone.selectedIndex].text.split(' · ').pop() + '.'
      : text('Ya no quedan horarios para ese día. Elige una fecha posterior.','No times remain for this day. Choose a later date.');
  }

  function errorFor(node) {
    if (node.id === 'hours') {
      if (!$('#slots input')) return '';
      if (!$('#slots :checked')) return text('Elige un horario para la llamada.','Choose a time for the call.');
      return '';
    }
    if (node === calendar) {
      if (!node.validity.valid) return text('Selecciona hoy o una fecha posterior.','Choose today or a future date.');
      if (!$('#slots input')) return text('Selecciona otro día con horarios disponibles.','Choose another day with available times.');
    }
    if (!node.value.trim() || (node === notes && plans.some(title => node.value.trim() === title+' —')))
      return text('Completa este campo.','Fill in this field.');
    if (node.validity.typeMismatch) return text('Escribe un correo como nombre@empresa.cl.','Enter an address such as name@company.com.');
    return '';
  }
  const fields = () => all('form input:not([type=radio]),form select,form textarea,#hours');
  function report(node) {
    const error = errorFor(node), id = 'error-'+node.id;
    let help = document.getElementById(id);
    const parent = node.id === 'hours' ? node : node.parentElement;
    const ids = (node.getAttribute('aria-describedby') || '').split(' ').filter(k=>k && k!==id);
    if (error) {
      if (!help) {
        help = document.createElement('span');
        help.id = id;
        help.className = 'field-error';
        parent.append(help);
      }
      help.textContent = error;
      node.setAttribute('aria-invalid','true');
      ids.push(id);
    } else {
      help?.remove();
      node.removeAttribute('aria-invalid');
    }
    if (ids.length) node.setAttribute('aria-describedby',ids.join(' '));
    else node.removeAttribute('aria-describedby');
    return error;
  }
  function validate(focus=false) {
    const box = $('#errors');
    box.replaceChildren();
    const invalid = fields().filter(report);
    box.hidden = invalid.length < 2;
    if (!box.hidden) {
      const heading = document.createElement('strong');
      heading.textContent = text('Revisa estos campos','Check these fields');
      box.append(heading);
      for (const node of invalid) {
        const link = document.createElement('a');
        const target = node.id === 'hours' ? $('#slots input') : node;
        link.href = '#'+target.id;
        link.textContent = (node.id === 'hours' ? $('legend') : node.labels[0].querySelector('span')).textContent;
        link.onclick = e => { e.preventDefault(); target.focus(); };
        box.append(link);
      }
    }
    if (focus && invalid.length) {
      const first = invalid[0].id === 'hours' ? $('#slots input') : invalid[0];
      (box.hidden ? first : box).focus();
    }
    return invalid.length === 0;
  }
  // Keep the full writing area in view when tabbing on a short screen.
  notes?.addEventListener('focus', () => {
    const rect = notes.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight)
      notes.scrollIntoView({block: 'nearest', inline: 'nearest'});
  });
  form.noValidate = true;
  function updateErrors(e) {
    const node = e.target.name === 'slot' ? $('#hours') : e.target;
    if (!$('#errors').hidden) validate();
    else if (node.hasAttribute('aria-invalid')) report(node);
    $('#feedback').textContent = '';
  }
  if (calendar) {
    for (const control of [calendar,zone]) control.addEventListener('change',()=>{
      updateHours();
      if ($('#hours').hasAttribute('aria-invalid')) report($('#hours'));
      if (calendar.value) report(calendar);
    });
  }
  form.addEventListener('input',updateErrors);
  form.addEventListener('change',updateErrors);
  form.addEventListener('focusout',e=>{
    if (e.target.matches('input[type=email]') && e.target.value) report(e.target);
  });
  form.addEventListener('submit', e=>{
    e.preventDefault();
    if (calendar) updateHours();
    if (!validate(true)) return;
    const selected = $('#slots input:checked');
    const subject = (calendar ? text('Videollamada de 20 min','20-minute call') : text('Cotización','Quote')) + ' | ' + service.value;
    const lines = [text('Hola, quisiera coordinar la siguiente solicitud.','Hello, I would like to discuss the following request.'),subject,$('#person').value.trim(),$('#company')?.value.trim(),$('#email').value.trim(),zone.value,
      calendar ? calendar.value+' · '+selected.nextElementSibling.textContent+' ('+selected.value+' UTC) · '+$('#platform').value : notes.value.trim()];
    const body = encodeURIComponent(lines.filter(Boolean).join('\n'));
    const wa = e.submitter?.value === 'wa';
    $('#feedback').textContent = wa
      ? text('Revisa el mensaje y envíalo en WhatsApp.','Review and send your message in WhatsApp.')
      : text('Envía el borrador desde tu aplicación de correo. Si no se abre, escribe a contacto@haciendopaginas.com.','Send the draft from your email app. If it does not open, write to contacto@haciendopaginas.com.');
    location.href = wa ? 'https://wa.me/56989533812?text='+body
      : 'mailto:contacto@haciendopaginas.com?subject='+encodeURIComponent(subject)+'&body='+body;
  });
})();
