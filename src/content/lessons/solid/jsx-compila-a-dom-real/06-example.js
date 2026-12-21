const _tpl = _tmpl(`<button>Enviar`);

const boton = (() => {
  const _el = _tpl();
  _effect(() => {
    _className(_el, clase());       // se re-ejecuta si clase cambia
    _el.disabled = cargando();      // ...o si cargando cambia
  });
  return _el;
})();
