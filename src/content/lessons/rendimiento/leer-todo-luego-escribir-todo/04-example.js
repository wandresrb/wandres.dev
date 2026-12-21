// El ancho del contenedor es el mismo para las N cajas: se lee una vez.
const anchoContenedor = contenedor.clientWidth;
for (const caja of cajas) {
  caja.style.width = anchoContenedor / 2 + 'px';
}
