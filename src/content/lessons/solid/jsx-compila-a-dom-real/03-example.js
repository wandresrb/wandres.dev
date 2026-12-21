// lo que genera, en esencia
import { template as _tmpl, insert as _insert } from "solid-js/web";

// 1) la porcion ESTATICA se hornea en una plantilla clonable
const _tpl = _tmpl(`<div class="card">Hola, `);

const saludo = (() => {
  const _el = _tpl();          // clona el nodo, no lo reconstruye
  _insert(_el, nombre, null);  // 2) la parte DINAMICA se liga aparte
  return _el;
})();
