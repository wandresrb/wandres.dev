const _tmpl$ = _$template(`<article class=post><h1>Solid</h1><p class=cuerpo>`);
const _el$ = _tmpl$(), _el$2 = _el$.firstChild.nextSibling;
_$insert(_el$2, contenido);   // el unico effect del componente
