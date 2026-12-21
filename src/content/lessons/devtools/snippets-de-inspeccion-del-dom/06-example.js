// Numera los elementos enfocables en su orden de tabulacion
(() => {
  const CLAVE = '__ordenTab';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; return; }

  const sel = 'a[href], area[href], button, input, select, textarea, iframe, [tabindex], [contenteditable="true"]';
  const visibles = [...document.querySelectorAll(sel)]
    .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0);

  // Orden real: primero los tabindex positivos por valor, luego los cero en orden de documento
  const positivos = visibles.filter(e => e.tabIndex > 0).sort((a, b) => a.tabIndex - b.tabIndex);
  const ceros = visibles.filter(e => e.tabIndex === 0);
  const orden = [...positivos, ...ceros];

  const marcas = orden.map((el, i) => {
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.textContent = String(i + 1) + (el.tabIndex > 0 ? ' (!' + el.tabIndex + ')' : '');
    d.style.cssText = `position:fixed;z-index:2147483647;left:${r.left}px;top:${r.top}px;background:${el.tabIndex > 0 ? '#f38ba8' : '#a6e3a1'};color:#11111b;font:11px/1.4 monospace;padding:0 3px;pointer-events:none;border-radius:2px`;
    document.body.appendChild(d);
    return d;
  });

  console.table(orden.map((el, i) => ({ n: i + 1, etiqueta: el.tagName.toLowerCase(), tabindex: el.tabIndex, texto: el.textContent.trim().slice(0, 30) })));
  if (positivos.length) console.warn('hay tabindex positivos, que rompen el orden natural:', positivos.length);
  globalThis[CLAVE] = () => marcas.forEach(m => m.remove());
})();
