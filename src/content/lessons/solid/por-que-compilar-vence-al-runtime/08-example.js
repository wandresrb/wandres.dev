// Solid: el <p> reactivo, sin nada que reconciliar
const _tmpl$ = _$template(`<p>`);
const _el$ = _tmpl$();
_$insert(_el$, total);   // un efecto de render envuelve total y reescribe el texto
