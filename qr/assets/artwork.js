/* Una sola composición para la pantalla, la imprenta y la descarga PNG. */
(() => {
  'use strict';
  const WIDTH = 1200;
  const XML = 'http://www.w3.org/2000/svg';
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

  function readUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('No pudimos leer el archivo.'));
      reader.readAsDataURL(file);
    });
  }

  // El SVG del usuario nunca se inserta en la página. Se abre como imagen aislada.
  function validateSvg(source) {
    if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source)) return false;
    const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
    if (doc.documentElement.namespaceURI !== XML || doc.documentElement.localName !== 'svg') return false;
    if (doc.querySelector('parsererror, script, foreignObject, image, animate, animateMotion, animateTransform, set, iframe')) return false;
    if (/@import|url\(\s*["']?(?!#)[a-z/]/i.test(source)) return false;
    return [...doc.querySelectorAll('*')].every(node =>
      [...node.attributes].every(attr => !/^on/i.test(attr.name) &&
        (attr.localName !== 'href' || attr.value.trim().startsWith('#'))));
  }

  // Aproximación vectorial por tramos de color. El SVG exportado no contiene
  // imágenes incrustadas ni enlaces a los archivos de la persona.
  function trace(ctx, side) {
    const pixels = ctx.getImageData(0, 0, side, side).data;
    const groups = new Map();
    function colorAt(index) {
      const [r,g,b,a] = pixels.subarray(index, index + 4);
      if (a < 12) return '';
      return [r,g,b,a].map(x => Math.round(x / 17).toString(16)).join('');
    }
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side;) {
        const start = x;
        const color = colorAt(4 * (y * side + x));
        do { x++; } while (x < side && color === colorAt(4 * (y * side + x)));
        if (!color) continue;
        const run = 'M' + start + ' ' + y + 'h' + (x - start) + 'v1H' + start + 'z';
        groups.set(color, (groups.get(color) || '') + run);
      }
    }
    if (!groups.size) throw new Error('El logo es transparente. Prueba otra imagen.');
    let drawing = '';
    groups.forEach((path, color) => {
      const rgb = color.slice(0, 3);
      const opacity = (parseInt(color[3], 16) / 15).toFixed(3);
      drawing += '<path fill="#' + rgb + '" fill-opacity="' + opacity + '" d="' + path + '"/>';
    });
    return {side, drawing};
  }

  async function logo(file) {
    const type = file.type.toLowerCase();
    if (!['image/svg+xml','image/png','image/jpeg'].includes(type) || !/\.(svg|png|jpe?g)$/i.test(file.name)) {
      throw new Error('Usa un logo PNG, JPG o SVG.');
    }
    if (!file.size || file.size > 3 * 1024 ** 2) throw new Error('Elige un logo de hasta 3 MB.');
    const isSvg = type === 'image/svg+xml';
    if (isSvg && !validateSvg(await file.text())) throw new Error('Usa un SVG sin scripts ni archivos vinculados.');
    const image = new Image();
    image.src = await readUrl(file);
    try { await image.decode(); } catch { throw new Error('No pudimos abrir el logo. Revisa la imagen.'); }
    if (image.naturalWidth * image.naturalHeight > 25000000) throw new Error('Reduce el logo a menos de 25 megapíxeles.');
    const canvas = document.createElement('canvas');
    const side = 192;
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    const ratio = side / Math.max(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * ratio, h = image.naturalHeight * ratio;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (side-w)/2, (side-h)/2, w, h);
    return trace(ctx, side);
  }

  function modules(qr) {
    let d = '';
    qr.matrix.forEach((row,y) => {
      for (let x = 0; x < row.length;) {
        if (!row[x]) { x++; continue; }
        const start = x;
        while (row[x]) x++;
        d += 'M' + start + ' ' + y + 'h' + (x-start) + 'v1H' + start + 'z';
      }
    });
    return d;
  }

  function stars() {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, r = i % 2 ? 17 : 35;
      points.push(Math.round(r * Math.sin(a)) + ',' + Math.round(-r * Math.cos(a)));
    }
    return Array.from({length:5}, (_,i) => '<polygon fill="#e89a08" points="' + points.join(' ') +
      '" transform="translate(' + (420 + i * 90) + ' 152)"/>').join('');
  }

  function lettering(label, fg, baseline) {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = 'bold 80px Arial, sans-serif';
    const width = line => ctx.measureText(line).width;
    const lines = [label];
    if (width(label) > 1024) {
      let min = Infinity, best = 0;
      const letters = Array.from(label);
      for (let i = 1; i < letters.length; i++) {
        const cut = letters[i] === ' ' ? 0 : 280;
        const score = cut + Math.max(width(letters.slice(0,i).join('')), width(letters.slice(i).join('')));
        if (score < min) { best = i; min = score; }
      }
      if (best) lines.splice(0,1,letters.slice(0,best).join('').trim(),letters.slice(best).join('').trim());
    }
    const size = Math.floor(Math.min(80, 80 * 998 / Math.max(1,...lines.map(width))));
    return lines.map((line, i) => {
      const y = baseline + Math.round((i - (lines.length-1)/2) * size * 1.15);
      return '<text x="600" y="' + y + '" fill="' + fg + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="' +
        size + '" font-weight="700">' + escape(line) + '</text>';
    }).join('');
  }

  function render(qr, path, {fg, bg, mark, format, label}) {
    const clean = format === 'plain', reviews = format === 'stars';
    const height = clean ? WIDTH : 1500;
    const pitch = Math.floor((clean ? WIDTH : 1032) / (qr.size + 8));
    const span = qr.size * pitch;
    const left = Math.floor((WIDTH - span) / 2);
    const top = Math.floor((clean ? 600 : reviews ? 886 : 865) - span / 2);
    const parts = [
      '<svg xmlns="' + XML + '" width="1200" height="' + height + '" viewBox="0 0 1200 ' + height + '" role="img" aria-label="Código QR' + (clean ? '' : ' con cartel') + '">',
      '<rect width="1200" height="' + height + '" fill="' + bg + '"/>'
    ];
    if (!clean) {
      parts.push('<rect x="40" y="40" width="1120" height="1420" rx="44" fill="none" stroke="' + fg + '" stroke-width="8"/>');
      if (reviews) parts.push(stars());
      parts.push(lettering(label, fg, reviews ? 293 : 215));
    }
    parts.push('<path shape-rendering="crispEdges" fill="' + fg + '" transform="translate(' + left + ' ' + top +
      ') scale(' + pitch + ')" d="' + path + '"/>');
    if (mark) {
      // La reserva mide aproximadamente una quinta parte del lado, no del área.
      const modules = Math.max(5, 2 * Math.floor(qr.size / 10) - 1 + (qr.size % 10 >= 5 ? 2 : 0));
      const box = modules * pitch;
      const x = left + (span - box) / 2, y = top + (span - box) / 2;
      const pad = Math.max(3, Math.round(box * .09));
      parts.push('<rect x="' + x + '" y="' + y + '" width="' + box + '" height="' + box + '" fill="#fff"/>',
        '<g shape-rendering="crispEdges" transform="translate(' + (x + pad) + ' ' + (y + pad) + ') scale(' +
        ((box - 2 * pad) / mark.side) + ')">' + mark.drawing + '</g>');
    }
    return parts.join('') + '</svg>';
  }

  function svgBlob(svg) {
    return new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
  }

  async function png(svg) {
    const source = URL.createObjectURL(svgBlob(svg));
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return await new Promise((resolve, reject) => canvas.toBlob(blob =>
        blob ? resolve(blob) : reject(new Error('No se pudo crear el PNG.')), 'image/png'));
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  window.HPArtwork = Object.freeze({logo, modules, render, svgBlob, png});
})();
