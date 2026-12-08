(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const CODES = Object.keys(window.CANTONS);
  const PLATE_RE = new RegExp('\\b(' + CODES.join('|') + ')\\s*[·.\\-]?\\s*(\\d{1,6})\\b');

  // --- Kanton-Auswahl füllen -------------------------------------------
  const sel = $('canton');
  sel.innerHTML = '<option value="">Kanton</option>' +
    CODES.map((c) => `<option value="${c}">${c}</option>`).join('');

  function updateLookup() {
    const code = sel.value;
    const num = $('number').value.trim();
    const link = $('lookup');
    if (!code) {
      $('canton-info').textContent = '';
      link.classList.add('disabled');
      link.removeAttribute('href');
      return;
    }
    const c = window.CANTONS[code];
    $('canton-info').textContent = `${c.name}${num ? ' · ' + code + ' ' + num : ''}`;
    link.classList.remove('disabled');
    link.href = c.url ||
      'https://www.google.ch/search?q=' + encodeURIComponent(`Halterauskunft Kontrollschild Kanton ${c.name} online`);
    // Nummer in die Zwischenablage, damit man sie im Portal einfügen kann.
    link.dataset.copy = num ? `${code} ${num}` : '';
  }
  sel.addEventListener('change', updateLookup);
  $('number').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
    updateLookup();
  });
  $('lookup').addEventListener('click', () => {
    const t = $('lookup').dataset.copy;
    if (t && navigator.clipboard) navigator.clipboard.writeText(t.split(' ')[1]).catch(() => {});
  });
  updateLookup();

  // --- Foto + Texterkennung --------------------------------------------
  let worker = null;
  async function getWorker() {
    if (worker) return worker;
    const base = new URL('vendor/tesseract/', location.href).href;
    worker = await Tesseract.createWorker('eng', 1, {
      workerPath: base + 'worker.min.js',
      corePath: base,
      langPath: base + 'lang',
    });
    await worker.setParameters({
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ·.-',
    });
    return worker;
  }

  function drawToCanvas(img) {
    const canvas = $('preview');
    const maxW = 1600;
    const scale = Math.min(1, maxW / img.width);
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.hidden = false;
    return canvas;
  }

  // Graustufen + Kontrast als Kopie für die Texterkennung
  function preprocess(src) {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      let g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      g = Math.max(0, Math.min(255, (g - 128) * 1.6 + 128));
      p[i] = p[i + 1] = p[i + 2] = g;
    }
    ctx.putImageData(d, 0, 0);
    return c;
  }

  function parsePlate(text) {
    const clean = text.toUpperCase().replace(/[O]/g, (m, i, s) => (/\d/.test(s[i - 1] || '') ? '0' : m));
    const m = clean.match(PLATE_RE);
    return m ? { canton: m[1], number: m[2] } : null;
  }

  $('camera').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const status = $('ocr-status');
    status.textContent = 'Bild wird geladen…';
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    const canvas = drawToCanvas(img);
    URL.revokeObjectURL(img.src);
    try {
      status.textContent = 'Schild wird erkannt…';
      const w = await getWorker();
      const { data } = await w.recognize(preprocess(canvas));
      const plate = parsePlate(data.text || '');
      if (plate) {
        sel.value = plate.canton;
        $('number').value = plate.number;
        status.textContent = `Erkannt: ${plate.canton} ${plate.number} – bitte prüfen.`;
      } else {
        status.textContent = 'Kein Schild erkannt. Bitte näher fotografieren oder manuell eingeben.';
      }
    } catch (err) {
      console.error(err);
      status.textContent = 'Texterkennung fehlgeschlagen. Bitte manuell eingeben.';
    }
    updateLookup();
    e.target.value = '';
  });

  // --- Telefonsuche ------------------------------------------------------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function search() {
    const who = $('who').value.trim();
    const where = $('where').value.trim();
    const status = $('search-status');
    const list = $('results');
    list.innerHTML = '';
    if (!who) { status.textContent = 'Bitte einen Namen eingeben.'; return; }
    status.textContent = 'Suche…';
    try {
      const r = await fetch(`api/tel.php?was=${encodeURIComponent(who)}&wo=${encodeURIComponent(where)}`);
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || r.statusText);
      if (!json.results.length) { status.textContent = 'Keine Einträge gefunden.'; return; }
      status.textContent = `${json.results.length} Treffer`;
      list.innerHTML = json.results.map((x) => `
        <li>
          <div class="who">${esc(x.name)}</div>
          <div class="muted">${esc(x.address)}</div>
          ${x.phone ? `<a class="btn call" href="tel:${esc(x.phone.replace(/[^\d+]/g, ''))}">📞 ${esc(x.phone)}</a>` : '<span class="muted">keine Nummer</span>'}
        </li>`).join('');
    } catch (err) {
      console.error(err);
      status.textContent = 'Fehler: ' + err.message;
    }
  }
  $('search').addEventListener('click', search);
  ['who', 'where'].forEach((id) => $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); }));
})();
