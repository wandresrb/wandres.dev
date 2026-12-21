conciliar(grupoBarras, barras, {
  clave: b => b.etiqueta,
  crear: () => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('class', 'barra');
    r.setAttribute('rx', 2);
    return r;
  },
  actualizar: (r, b) => {
    r.setAttribute('x', b.x);
    r.setAttribute('y', b.y);
    r.setAttribute('width', b.ancho);
    r.setAttribute('height', b.alto);
  },
});
