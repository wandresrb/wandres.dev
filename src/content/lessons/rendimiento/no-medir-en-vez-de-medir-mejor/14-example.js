class MedidorDeFila {
  constructor(contenedor) {
    this.contenedor = contenedor;
    this.alto = 0;
    this.ancho = 0;

    // El callback de ResizeObserver se ejecuta DESPUES del layout:
    // leer contentRect no fuerza nada.
    this.ro = new ResizeObserver(([entrada]) => {
      this.ancho = entrada.contentRect.width;
      this.alto = entrada.borderBoxSize?.[0]?.blockSize ?? entrada.contentRect.height;
      this.contenedor.dispatchEvent(new CustomEvent('medidas'));
    });
    this.ro.observe(contenedor);
  }

  destruir() {
    this.ro.disconnect();
  }
}
