// Vigila los cambios de estado ARIA de un elemento mientras interactuas
new MutationObserver(ms => {
  for (const m of ms) console.log(m.attributeName, '->', m.target.getAttribute(m.attributeName));
}).observe($0, { attributes: true, attributeFilter: ['aria-expanded', 'aria-checked', 'aria-selected', 'aria-pressed', 'aria-current', 'aria-invalid'] });
