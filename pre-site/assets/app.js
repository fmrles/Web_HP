(() => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const en = params.get('lang') === 'en';
  const tr = (es,eng) => en ? eng : es;
  const menu = one('#menu'), nav = one('#nav');
  const page = document.body.dataset.page;
  const local = location.protocol === 'file:';

  for (const link of all('a[href]')) {
    const path = link.getAttribute('href');
    const language = link.closest('.langs');
    if (language) {
      const target = new URL(location.href);
      target.searchParams.set('lang',link.lang);
      link.href = target.href;
      link.onclick = () => {
        const plan = one('#plan');
        if (plan) {
          if (plan.value && !one('#plan-field').hidden) target.searchParams.set('plan',plan.value);
          else target.searchParams.delete('plan');
          if (one('#service').value) target.searchParams.set('servicio',one('#service').value);
        }
        target.hash = location.hash;
        link.href = target.href;
      };
    } else if (/^[a-z-]+\.html/.test(path)) {
      const url = new URL(path,location.href);
      const atRoot = /^\/(?:index\.html|(?:desarrollo-web|soporte-moodle|nosotros|contacto|agenda)(?:\.html|\/)?)?$/.test(location.pathname);
      if (!local && atRoot) url.pathname = path.startsWith('index.') ? '/' : '/' + path.split('.')[0] + '/';
      if (en) url.searchParams.set('lang','en');
      link.href = url.href;
    }
  }

  if (en) {
    document.documentElement.lang = 'en';
    all('[data-en]').forEach(el => el.textContent = el.dataset.en);
    one('.langs [lang=es]').removeAttribute('aria-current');
    one('.langs [lang=en]').setAttribute('aria-current','true');
    menu.setAttribute('aria-label','Menu');
    if (one('#copy')) one('#copy').setAttribute('aria-label','Request summary');
    const data = document.body.dataset;
    document.title = data.title + ' | Haciendo Páginas SpA';
    one('[property="og:title"]').content = document.title;
    one('[property="og:locale"]').content = 'en_US';
    one('[name=description]').content = one('[property="og:description"]').content = data.description;
    const url = one('[hreflang=en]').href;
    one('[rel=canonical]').href = one('[property="og:url"]').content = url;
    const script = one('script[type="application/ld+json"]');
    if (script) {
      const schema = JSON.parse(script.textContent);
      const [,current,faq] = schema['@graph'];
      Object.assign(current,{url,name:data.title,description:data.description,inLanguage:'en'});
      if (current.mainEntity) current.mainEntity.name = data.title;
      if (current.about) current.about.name = data.title;
      if (faq) {
        faq.inLanguage = 'en';
        all('details').forEach((el,i) => {
          if (faq.mainEntity[i]) {
            faq.mainEntity[i].name = el.querySelector('summary').textContent;
            faq.mainEntity[i].acceptedAnswer.text = el.querySelector('p').textContent;
          }
        });
      }
      script.textContent = JSON.stringify(schema);
    }
  }

  function expand(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick = () => {
    expand(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus();
  };
  document.addEventListener('click', e => {
    if (menu.contains(e.target)) return;
    if (!nav.contains(e.target) || e.target.closest('a')) expand(false);
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      expand(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:1014px)').addEventListener('change',()=>expand(false));

  const panel = b => document.getElementById(b.getAttribute('aria-controls'));
  all('[role=tablist]').forEach(list => {
    const tabs = Array.from(list.children);
    function select(active) {
      tabs.forEach(b => {
        b.setAttribute('aria-selected',String(active === b));
        b.tabIndex = active === b ? 0 : -1;
        panel(b).hidden = active !== b;
      });
    }
    tabs.forEach((btn,i) => {
      btn.onclick = () => select(btn);
      btn.onkeydown = e => {
        const n = tabs.length;
        const keys = list.getAttribute('aria-orientation') === 'vertical' ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight'];
        const target = {[keys[0]]:(i+n-1)%n,[keys[1]]:(i+1)%n,Home:0,End:n-1}[e.key];
        if (target === undefined) return;
        e.preventDefault();
        select(tabs[target]);
        tabs[target].focus();
      };
    });
  });

  all('details').forEach(d => {
    const sync = () => d.querySelector('summary').setAttribute('aria-expanded',String(d.open));
    d.ontoggle = sync;
    sync();
  });

  const form = one('form');
  if (!form) return;
  const zone = one('#zone'), date = one('#date'), service = one('#service');
  const plan = one('#plan'), slots = one('#slots');
  const label = select => select.selectedOptions[0].textContent;
  form.noValidate = true;

  if (service) {
    const showService = () => {
      const note = one('#service-note');
      note.textContent = label(service);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = getComputedStyle(service).font || '16px Arial';
      note.hidden = !service.value || ctx.measureText(note.textContent).width < service.clientWidth - 60;
      if (plan) {
        one('#plan-field').hidden = !['4','5'].includes(service.value);
        plan.disabled = one('#plan-field').hidden;
      }
    };
    if (/^[0-7]$/.test(params.get('servicio') || '')) service.value = params.get('servicio');
    if (plan && /^[012]$/.test(params.get('plan') || '')) {
      service.value = '4';
      plan.value = params.get('plan');
    }
    service.addEventListener('change',showService);
    new ResizeObserver(showService).observe(service);
    document.fonts.ready.then(showService);
    showService();
  }

  function report(key,text) {
    const control = key === 'slot' ? one('#hours') : form.elements.namedItem(key);
    if (!control) return;
    control.setAttribute('aria-invalid',String(Boolean(text)));
    const errEl = one('#error-'+key);
    if (errEl) errEl.textContent = text;
  }

  function updateOffsets() {
    const instant = date?.value ? new Date(date.value+'T15:00:00Z') : new Date();
    for (const option of zone.options) {
      const parts = new Intl.DateTimeFormat('en-US',{timeZone:option.value,timeZoneName:'shortOffset'}).formatToParts(instant);
      const offset = parts.find(p=>p.type==='timeZoneName').value.replace('GMT','UTC');
      option.textContent = offset + ' · ' + option.textContent.split(' · ').pop();
    }
  }
  if (zone && !date) updateOffsets();

  function renderTimes() {
    updateOffsets();
    const now = new Date();
    const day = new Intl.DateTimeFormat('sv-SE',{timeZone:zone.value,year:'numeric',month:'2-digit',day:'2-digit'});
    const clock = new Intl.DateTimeFormat('en-GB',{timeZone:zone.value,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    date.min = day.format(now);
    const previous = one('#slots :checked')?.value;
    slots.replaceChildren();
    if (date.validity.valid) {
      for (const hour of [13,14,15,16,17,18]) {
        const start = new Date(date.value+'T'+hour+':00:00Z');
        if (!(start > now)) continue;
        const item = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span');
        input.type = 'radio';
        input.name = 'slot';
        input.value = start.toISOString();
        input.required = true;
        input.checked = previous === input.value;
        input.setAttribute('aria-describedby','error-slot');
        span.textContent = clock.format(start);
        item.append(input,span);
        slots.append(item);
      }
    }
    one('#slot-note').textContent = slots.childElementCount
      ? tr('Horario expresado en ','Times shown in ') + (label(zone).split(' · ')[1] || label(zone)) + '.'
      : tr('Selecciona otra fecha para ver bloques disponibles.','Choose another date to view available slots.');
    report('slot','');
  }

  if (date) {
    date.value = new Intl.DateTimeFormat('sv-SE',{timeZone:zone.value}).format(Date.now()+86400000);
    renderTimes();
    date.addEventListener('change',renderTimes);
    zone.addEventListener('change',renderTimes);
  }

  const messages = {
    name: tr('Indica tu nombre y apellido.','Enter your full name.'),
    email: tr('Ingresa un correo corporativo válido (ej. nombre@empresa.com).','Enter a valid work email (e.g. name@company.com).'),
    company: tr('Indica tu empresa o institución.','Enter your organization.'),
    service: tr('Selecciona la capacidad requerida.','Select a service capability.'),
    message: tr('Describe brevemente el alcance e integraciones esperadas.','Briefly describe the expected scope and integrations.'),
    date: tr('Selecciona una fecha con horarios disponibles.','Choose a date with available times.'),
    slot: tr('Selecciona un bloque horario de inicio.','Select a start time slot.')
  };

  const controls = all('form [required]:not([type=radio])');
  function validate(field) {
    const ok = field.validity.valid && field.value.trim() &&
      (field.name !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) &&
      (field !== date || slots.childElementCount > 0);
    report(field.name, ok ? '' : messages[field.name] || tr('Completa este campo.','Complete this field.'));
    return ok;
  }

  const dispatchBox = one('#dispatch-box');

  form.addEventListener('input', e => {
    if (dispatchBox) dispatchBox.hidden = true;
    if (e.target.name === 'slot') report('slot','');
    else if (e.target.getAttribute('aria-invalid') === 'true') validate(e.target);
  });
  if (date) date.addEventListener('change', () => validate(date));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (date) renderTimes();
    const invalid = controls.filter(field => !validate(field));
    const slot = one('#slots input:checked');
    if (date && slots.childElementCount && !slot) {
      report('slot',messages.slot);
      invalid.push(one('#slots input'));
    }
    if (invalid.length) {
      invalid.sort((a,b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
      invalid[0].focus();
      return;
    }

    const topic = label(form.elements.namedItem('service'));
    const heading = page === 'contacto'
      ? tr('Solicitud Corporativa','Enterprise Enquiry')
      : tr('Sesión Técnica (20 min)','Technical Session (20 min)');
    const lines = [heading + ' — Haciendo Páginas SpA', ''];
    for (const field of controls) {
      const key = field.labels[0].querySelector('span').textContent;
      lines.push(key + ': ' + (field.tagName === 'SELECT' ? label(field) : field.value.trim()));
      if (field === date) {
        lines.push(tr('Bloque seleccionado','Selected slot') + ': ' + slot.nextElementSibling.textContent + ' (' + slot.value.slice(11,16) + ' UTC)');
      }
    }
    if (plan && !plan.disabled && plan.value) lines.push('Plan SLA: ' + label(plan));
    const body = lines.join('\r\n');
    const subject = heading + ' | ' + topic;

    // Optional server endpoint hook when deployed with backend (e.g. data-endpoint="/api/lead.php")
    if (form.dataset.endpoint) {
      try {
        const res = await fetch(form.dataset.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject, body })
        });
        if (res.ok && dispatchBox) {
          dispatchBox.hidden = false;
          one('#dispatch-title').textContent = tr('Solicitud recibida por ingeniería','Request received by engineering');
          one('#copy').value = body;
          dispatchBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
      } catch (_) {}
    }

    const mailtoHref = 'mailto:contacto@haciendopaginas.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    const gmailHref = 'https://mail.google.com/mail/?view=cm&fs=1&to=contacto@haciendopaginas.com&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    const waHref = 'https://wa.me/56989533812?text=' + encodeURIComponent(body);

    if (dispatchBox) {
      one('#send-wa').href = waHref;
      one('#send-gmail').href = gmailHref;
      one('#send-mailto').href = mailtoHref;
      one('#copy').value = body;
      const copyBtn = one('#btn-copy');
      if (copyBtn) {
        copyBtn.onclick = async () => {
          try {
            await navigator.clipboard.writeText(body);
            copyBtn.textContent = tr('✓ Resumen copiado','✓ Summary copied');
            setTimeout(() => { copyBtn.textContent = tr('Copiar resumen','Copy summary'); }, 2400);
          } catch (_) {
            one('#copy').select();
          }
        };
      }
      dispatchBox.hidden = false;
      dispatchBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
})();
