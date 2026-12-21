import { insert as _$insert, effect as _$effect, classList as _$classList } from "solid-js/web";

const Tarjeta = (props) => {
  return (() => {
    const _el$ = _tmpl$();               // clona el esqueleto
    const _el$2 = _el$.firstChild;       // el <h2>
    const _el$3 = _el$2.nextSibling;     // el <span>

    _$insert(_el$3, () => props.nombre());  // contenido vivo del span

    _$effect(() => _$classList(_el$, { activa: props.activo() }));

    return _el$;
  })();
};
