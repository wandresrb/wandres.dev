// Un unico snippet que instala toda tu caja de herramientas
globalThis.h = {
  desborde: () => $$('*').filter(e => e.scrollWidth > e.clientWidth + 1),
  sinAlt: () => $$('img:not([alt])'),
  tabulables: () => $$('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
    .filter(e => !e.disabled && e.offsetParent !== null),
  fijos: () => $$('*').filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position))
};
console.log('herramientas en h:', Object.keys(globalThis.h).join(', '));
