function soportaAtRule(texto) {
  const hoja = new CSSStyleSheet();
  try {
    hoja.insertRule(texto);
    return hoja.cssRules.length === 1;
  } catch {
    return false;
  }
}

soportaAtRule('@container (width > 10px) { .x { color: red } }');
