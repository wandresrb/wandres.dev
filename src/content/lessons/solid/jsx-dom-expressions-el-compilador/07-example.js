import { template as _$template, insert as _$insert } from "solid-js/web";

const _tmpl$ = _$template(`<p class=card>Hola, `);   // la parte fija, una vez

const saludo = (() => {
  const _el$ = _tmpl$();            // clona el nodo
  _$insert(_el$, nombre, null);     // la parte viva se liga aparte
  return _el$;
})();
