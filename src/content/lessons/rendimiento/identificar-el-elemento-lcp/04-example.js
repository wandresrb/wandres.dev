function selectorDe(el) {
  if (!el) return 'sin-elemento';
  const partes = [];
  let n = el;
  while (n && n.nodeType === 1 && partes.length < 5) {
    let p = n.nodeName.toLowerCase();
    if (n.id) { partes.unshift(p + '#' + n.id); break; }
    const clase = [...n.classList].find((c) => !/\d/.test(c));
    if (clase) p += '.' + clase;
    const hermanos = n.parentNode
      ? [...n.parentNode.children].filter((h) => h.nodeName === n.nodeName)
      : [];
    if (hermanos.length > 1) p += ':nth-of-type(' + (hermanos.indexOf(n) + 1) + ')';
    partes.unshift(p);
    n = n.parentElement;
  }
  return partes.join('>');
}
