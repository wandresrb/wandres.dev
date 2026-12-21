const fila = _$createComponent(Fila, _$mergeProps(datos, {
  get children() { return titulo(); },   // hijo dinamico como getter
}));
