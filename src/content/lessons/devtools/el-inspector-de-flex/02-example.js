// Por que no encogen los hijos de un contenedor flex
console.table(
  [...$0.children].map(el => {
    const cs = getComputedStyle(el);
    return {
      elemento: el.tagName + (el.className ? '.' + String(el.className).split(' ')[0] : ''),
      basis: cs.flexBasis,
      grow: cs.flexGrow,
      shrink: cs.flexShrink,
      minWidth: cs.minWidth,
      anchoReal: Math.round(el.getBoundingClientRect().width)
    };
  })
);
