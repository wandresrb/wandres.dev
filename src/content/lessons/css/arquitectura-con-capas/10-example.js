const aplanar = (reglas, dentro = false) =>
  [...reglas].flatMap((r) =>
    r.cssRules
      ? aplanar(r.cssRules, dentro || r.name !== undefined)
      : r.selectorText
        ? [{ selector: r.selectorText, enCapa: dentro }]
        : []
  );

const todas = [...document.styleSheets].flatMap((h) => {
  try { return aplanar(h.cssRules); } catch { return []; }
});

console.log('sin capa:', todas.filter((r) => !r.enCapa).length, 'de', todas.length);
