// Detener solo cuando aparezca una clase concreta
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.target.classList.contains('oculto')) { debugger; }
  }
}).observe($0, { attributes: true, attributeFilter: ['class'] });
