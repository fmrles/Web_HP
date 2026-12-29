(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const value = id => $(id).value.trim();
  const art = window.HPArtwork;
  const tabs = all('[role="tab"]');
  const formats = all('input[name="format"]');
  const initialLabels = {table:'Escanea nuestra carta', stars:'Califícanos en Google'};
  const selectedFormat = () => formats.find(item => item.checked).value;
  const captions = {...initialLabels};
  const utf8 = new TextEncoder();
  let kind = 'url';
  let mark = null, pdfReady = false, busy = false;
  let logoJob = 0, pdfJob = 0, generating = false;
  let cache, svg = '';
  let editing = false;

  // Contenido. Ninguno de estos valores se envía a un servidor.
  class FieldError extends Error {
    constructor(id, message) { super(message); this.id = id; }
  }

  function web(id) {
    const raw = value(id);
    if (!raw) throw new FieldError(id, 'Escribe la dirección web que abrirá el QR.');
    const error = new FieldError(id, 'Ingresa una dirección web válida, por ejemplo, ejemplo.cl/carta.');
    if (/[\s\\]/.test(raw) || /^(?!https?:\/\/)[a-z][\w+.-]*:(?!\d+($|\/))/i.test(raw)) throw error;
    const normalized = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
    let url;
    try { url = new URL(normalized); } catch { throw error; }
    const host = url.hostname;
    if (!/^https?:$/.test(url.protocol) || url.username || url.password ||
        !/^https?:\/\/[^/]/i.test(normalized) || host.length > 253 ||
        (!host.startsWith('[') && (!host.includes('.') || !host.split('.').every(piece => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(piece))))) throw error;
    return url.pathname === '/' && !url.search && !url.hash && !normalized.endsWith('/') ?
      url.href.replace(/\/$/, '') : url.href;
  }

  function reviews() {
    const link = web('review');
    const {hostname, pathname, searchParams} = new URL(link);
    const short = ['maps.app.goo.gl','g.page','share.google'].includes(hostname) && pathname.length > 1;
    const maps = /^(?:(?:www|maps|search|business)\.)?google\.(?:com|cl|es|pe|com\.[a-z]{2}|co\.[a-z]{2}|[a-z]{2})$/.test(hostname) &&
      (/^\/(?:maps|local|reviews|business)(?:\/|$)/.test(pathname) ||
        (hostname.startsWith('maps.') && (pathname.length > 1 || searchParams.size)) ||
        (pathname === '/search' && searchParams.has('q')));
    if (!short && !maps && !(hostname === 'goo.gl' && pathname.startsWith('/maps/'))) {
      throw new FieldError('review', 'Usa un enlace de reseñas de Google o una ubicación de Google Maps.');
    }
    return link;
  }

  function whatsapp() {
    const code = value('dial').replace(/^\+/, '');
    if (!/^[1-9]\d{0,2}$/.test(code)) throw new FieldError('dial', 'Revisa el código del país, por ejemplo, +56.');
    const local = value('phone').replace(/[\s().-]/g, '');
    if (!/^\d{6,14}$/.test(local) || code.length + local.length > 15) {
      throw new FieldError('phone', 'Ingresa el número local con su código de área, sin repetir el país.');
    }
    const message = value('message');
    return 'https://wa.me/' + code + local + (message ? '?text=' + encodeURIComponent(message) : '');
  }

  const wifiEscape = str => str.replace(/[\\;,":]/g, '\\$&');
  function wifi() {
    const security = $('security').value;
    const ssid = $('ssid').value;
    if (!ssid || utf8.encode(ssid).length > 32) throw new FieldError('ssid', 'Ingresa el nombre de la red, de hasta 32 bytes.');
    const password = security === 'nopass' ? '' : $('password').value;
    if (security !== 'nopass' && !password) throw new FieldError('password', 'Ingresa la contraseña de la red.');
    return 'WIFI:T:' + security + ';S:' + wifiEscape(ssid) + ';P:' + wifiEscape(password) + ';;';
  }

  const cardEscape = str => str.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  function fold(line) {
    let result = '', bytes = 0;
    for (const ch of line) {
      const length = utf8.encode(ch).length;
      if (bytes + length > 75) { result += '\r\n '; bytes = 1; }
      result += ch;
      bytes += length;
    }
    return result;
  }

  function vcard() {
    const name = value('name');
    if (!name) throw new FieldError('name', 'Escribe el nombre del contacto.');
    const [given,...family] = name.split(/\s+/);
    const lines = ['BEGIN:VCARD','VERSION:3.0',
      'N:' + cardEscape(family.join(' ')) + ';' + cardEscape(given) + ';;;',
      'FN:' + cardEscape(name)];
    if (value('company')) lines.push('ORG:' + cardEscape(value('company')));
    if (value('role')) lines.push('TITLE:' + cardEscape(value('role')));
    if (value('tel')) {
      const tel = value('tel').replace(/[\s().-]/g, '');
      if (!/^\+?[0-9]{6,15}$/.test(tel)) throw new FieldError('tel','Revisa el número de teléfono.');
      lines.push('TEL;TYPE=WORK,VOICE:' + tel);
    }
    if (value('email')) {
      if (!$('email').validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) {
        throw new FieldError('email', 'Ingresa un correo electrónico válido.');
      }
      lines.push('EMAIL;TYPE=INTERNET:' + value('email'));
    }
    if (value('website')) lines.push('URL:' + web('website'));
    lines.push('END:VCARD');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  const contents = {
    url: () => web('url'), wa: whatsapp, google: reviews, wifi, vcard,
    pdf() {
      if (!pdfReady) throw new FieldError('pdf', 'Elige un PDF para probar el cartel.');
      return web('pdfUrl');
    }
  };

  // Luminancia relativa sRGB y contraste WCAG, sin redondear antes de comparar.
  function luminance(hex) {
    const [r,g,b] = hex.slice(1).match(/../g).map(pair => {
      const c = parseInt(pair,16) / 255;
      return c <= .04045 ? c / 12.92 : ((c+.055) / 1.055) ** 2.4;
    });
    return r * .2126 + g * .7152 + b * .0722;
  }

  function contrast() {
    const fg = luminance($('fg').value), bg = luminance($('bg').value);
    const ratio = (Math.max(fg,bg) + .05) / (Math.min(fg,bg) + .05);
    const issue = ratio < 4.5 || fg > bg;
    const score = ratio.toFixed(2).replace('.',',') + ':1';
    const status = $('contrast');
    status.classList.toggle('warn', issue);
    status.querySelector('use').setAttribute('href', issue ? '#i-alert' : '#i-good');
    status.querySelector('span').textContent = !issue ? 'Buen contraste (' + score + ')' :
      (ratio < 4.5 ? 'Contraste bajo (' + score + '). Busca al menos 4,5:1. ' : '') +
      (fg > bg ? 'El QR está más claro que el fondo. ' : '') +
      'Puede fallar el escaneo. Usa un color oscuro sobre un fondo claro.';
  }

  function note(id, text, error = false) {
    const node = $(id);
    node.hidden = !text;
    node.textContent = text;
    node.classList.toggle('error', error);
  }

  function actions() {
    ['svg','png','enlarge','print'].forEach(id => { $(id).disabled = !svg || busy || generating; });
  }

  function render() {
    contrast();
    note('downloadMessage','');
    note('error','');
    all('[aria-invalid]').forEach(el => {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
    const format = selectedFormat();
    try {
      for (const id of ['fgHex','bgHex']) {
        if (!/^#?[a-f0-9]{6}$/i.test(value(id))) throw new FieldError(id, 'Usa un color hexadecimal de seis dígitos, por ejemplo, #0058C4.');
      }
      const text = contents[kind]();
      const level = mark ? 'H' : 'M';
      if (!cache || cache.text !== text || cache.qr.level !== level) {
        const qr = window.HPQR.encode(text, level);
        cache = {text, qr, path:art.modules(qr)};
      }
      const label = value('caption');
      if (format !== 'plain' && !label) throw new FieldError('caption', 'Agrega el texto del cartel.');
      svg = art.render(cache.qr, cache.path, {
        fg:$('fg').value, bg:$('bg').value, mark, format, label
      });
      $('paper').classList.toggle('framed', format !== 'plain');
      $('paper').dataset.level = level;
    } catch (err) {
      svg = '';
      cache = undefined;
      const message = err instanceof FieldError || err instanceof RangeError ? err.message : 'No se pudo crear el código. Revisa los datos.';
      $('empty').querySelector('p').textContent = message;
      if (editing || !err.id || ['caption','fgHex','bgHex'].includes(err.id)) {
        note('error', message, true);
        if (err.id) {
          $(err.id).setAttribute('aria-invalid','true');
          $(err.id).setAttribute('aria-describedby','error');
        }
      }
      delete $('paper').dataset.level;
    }
    $('paper').hidden = !svg;
    $('empty').hidden = !!svg;
    // El generador escapa el texto y construye los trazados a partir de números.
    $('paper').innerHTML = svg;
    $('printOnly').innerHTML = svg;
    actions();
  }

  function setFormat(format) {
    formats.forEach(item => { item.checked = item.value === format; });
    $('captionRow').hidden = format === 'plain';
    $('caption').value = captions[format] || '';
  }

  function switchTab(next) {
    if (kind === next.dataset.kind) return;
    tabs.forEach(tab => {
      const active = tab === next;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', active);
      $(tab.getAttribute('aria-controls')).hidden = !active;
    });
    kind = next.dataset.kind;
    editing = false;
    setFormat(kind === 'google' ? 'stars' : kind === 'pdf' ? 'table' : 'plain');
    render();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => switchTab(tab));
    tab.addEventListener('keydown', e => {
      const columns = getComputedStyle(tab.parentElement).gridTemplateColumns.split(' ').length;
      const move = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1};
      if (columns < tabs.length) { move.ArrowUp = i-columns; move.ArrowDown = i+columns; }
      if (!Object.hasOwn(move, e.key) || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      const next = tabs[(move[e.key]+tabs.length)%tabs.length];
      next.focus();
      switchTab(next);
    });
  });

  document.querySelector('.editor').addEventListener('submit', e => e.preventDefault());
  document.querySelector('.editor').addEventListener('input', e => {
    const target = e.target;
    if (target.type === 'file') return;
    if (target.closest('.panel')) editing = true;
    if (target.name === 'format') setFormat(target.value);
    if (target.id === 'caption') captions[selectedFormat()] = target.value;
    if (target.id === 'security') $('passwordRow').hidden = target.value === 'nopass';
    if (target.type === 'color') $(target.id + 'Hex').value = target.value.toUpperCase();
    if (target.id.endsWith('Hex')) {
      const hex = value(target.id).replace(/^#/, '');
      if (/^[0-9a-f]{6}$/i.test(hex)) $(target.id.slice(0,2)).value = '#' + hex;
    }
    render();
  });
  ['fg','bg'].forEach(key => {
    $(key+'Hex').addEventListener('blur', e => {
      if (/^#?[a-f0-9]{6}$/i.test(e.target.value)) e.target.value = $(key).value.toUpperCase();
    });
    $(key).parentElement.addEventListener('click', e => {
      if (e.target === e.currentTarget) $(key).click();
    });
  });
  $('clear').onclick = () => { $('url').value = ''; $('url').focus(); editing = false; render(); };
  $('reveal').onclick = () => {
    const show = $('password').type === 'password';
    $('password').type = show ? 'text' : 'password';
    $('reveal').setAttribute('aria-pressed',show);
    $('reveal').setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
  };

  function fileState(key, file) {
    const wrapper = $(key + 'Picked');
    wrapper.hidden = !file;
    wrapper.querySelector('span').textContent = file ? file.name : '';
    wrapper.title = file ? file.name : '';
    $(key).hidden = !!file;
    if (!file) $(key).value = '';
  }

  $('logo').onchange = async () => {
    const file = $('logo').files[0];
    if (!file) return;
    const job = ++logoJob;
    busy = true;
    actions();
    note('logoMessage','Procesando logo…');
    try {
      const image = await art.logo(file);
      if (job !== logoJob) return;
      mark = image;
      fileState('logo',file);
      note('logoMessage','Corrección alta H (30 %). Prueba el QR con tu celular antes de imprimir.');
    } catch (error) {
      if (job !== logoJob) return;
      mark = null;
      fileState('logo',null);
      note('logoMessage',error.message,true);
    } finally {
      if (job === logoJob) { busy = false; render(); }
    }
  };

  function removeLogo() {
    logoJob++;
    busy = false;
    mark = null;
    fileState('logo',null);
    note('logoMessage','');
  }
  $('removeLogo').onclick = () => { removeLogo(); $('logo').focus(); render(); };

  $('pdf').onchange = async () => {
    const file = $('pdf').files[0];
    if (!file) return;
    const job = ++pdfJob;
    pdfReady = false;
    fileState('pdf',null);
    if (kind === 'pdf') { editing = false; render(); }
    try {
      if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf')) throw new Error('Selecciona un archivo .pdf.');
      if (!file.size || file.size > 10 * 1024 ** 2) throw new Error('El PDF debe pesar como máximo 10 MB y tener contenido.');
      const header = await file.slice(0,8).text();
      const end = await file.slice(-2048).text();
      if (!/^%PDF-\d\.\d/.test(header) || !end.includes('%%EOF')) throw new Error('El archivo no tiene una estructura PDF reconocible.');
      if (job !== pdfJob) return;
      pdfReady = true;
      fileState('pdf',file);
      if (kind === 'pdf') { editing = true; render(); }
    } catch (error) {
      if (job === pdfJob && kind === 'pdf') note('error',error.message,true);
    }
  };
  $('removePdf').onclick = () => {
    pdfJob++;
    pdfReady = false;
    fileState('pdf',null);
    $('pdf').focus();
    editing = false;
    render();
  };
  $('reset').onclick = () => {
    for (const id of ['fg','bg','fgHex','bgHex']) $(id).value = $(id).defaultValue;
    Object.assign(captions,initialLabels);
    removeLogo();
    setFormat('plain');
    render();
  };

  async function download(type) {
    if (!svg || busy || generating) return;
    const name = 'hp-qr-' + kind + '-' + selectedFormat() + '.' + type;
    generating = true;
    actions();
    try {
      const file = type === 'svg' ? art.svgBlob(svg) : await art.png(svg);
      const link = document.createElement('a');
      link.download = name;
      link.href = URL.createObjectURL(file);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      note('downloadMessage','No se pudo descargar el archivo. Intenta con el otro formato.',true);
    } finally {
      generating = false;
      actions();
    }
  }

  $('svg').onclick = () => download('svg');
  $('png').onclick = () => download('png');
  $('print').onclick = () => { if (svg) window.print(); };
  $('enlarge').onclick = () => { $('large').innerHTML = svg; $('zoom').showModal(); };
  $('close').onclick = () => $('zoom').close();
  $('zoom').addEventListener('close', () => $('large').replaceChildren());
  $('zoom').addEventListener('click', e => { if (e.target === $('zoom')) $('zoom').close(); });

  const menu = document.querySelector('.menu');
  function expand(open) {
    menu.setAttribute('aria-expanded',open);
    $('mobileNav').hidden = !open;
  }
  menu.onclick = () => expand($('mobileNav').hidden);
  document.addEventListener('click', e => { if (!menu.contains(e.target)) expand(false); });
  document.addEventListener('focusin', e => {
    if (e.target !== menu && !$('mobileNav').contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('mobileNav').hidden) { expand(false); menu.focus(); }
  });
  function currentSection() {
    all('nav a').forEach(link => {
      if (link.hash === (location.hash || '#generador')) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',currentSection);
  currentSection();
  render();
})();
