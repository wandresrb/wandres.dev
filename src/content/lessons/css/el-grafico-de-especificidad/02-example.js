const aplanar = (reglas) =>
  [...reglas].flatMap((r) => (r.cssRules ? aplanar(r.cssRules) : [r]));

const todas = [...document.styleSheets].flatMap((hoja) => {
  try { return aplanar(hoja.cssRules); } catch { return []; }
});

const deEstilo = todas.filter((r) => r.selectorText);
console.log('reglas de estilo', deEstilo.length);
