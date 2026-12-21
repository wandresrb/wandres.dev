function soportaStyleQueries() {
  const hoja = new CSSStyleSheet();
  try {
    hoja.insertRule('@container style(--x: 1) { .z { color: red } }');
  } catch {
    return false;
  }
  return hoja.cssRules.length === 1;
}

document.documentElement.classList.toggle('sq', soportaStyleQueries());
