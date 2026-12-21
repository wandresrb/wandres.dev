function soportaScope() {
  try {
    const hoja = new CSSStyleSheet();
    hoja.insertRule('@scope (.a) to (.b) { .c { color: red } }');
    return hoja.cssRules.length === 1;
  } catch {
    return false;
  }
}

document.documentElement.classList.toggle('sin-scope', !soportaScope());
