export class Bucle {
  constructor({ elemento, actualizar, dibujar, dtMaximo = 50 }) {
    this.elemento = elemento;
    this.actualizar = actualizar;
    this.dibujar = dibujar;
    this.dtMaximo = dtMaximo;

    this.id = 0;
    this.anterior = null;
    this.continuo = false;        // true: anima; false: solo dibuja al invalidar
    this.pendiente = false;       // hay un dibujo bajo demanda programado
    this.visible = true;
    this.enPantalla = true;

    this.alCambiarVisibilidad = () => {
      this.visible = !document.hidden;
      this.revisar();
    };
    document.addEventListener('visibilitychange', this.alCambiarVisibilidad);

    this.observador = new IntersectionObserver(entradas => {
      this.enPantalla = entradas[0].isIntersecting;
      this.revisar();
    }, { threshold: 0 });
    this.observador.observe(elemento);
  }

  get puedeCorrer() { return this.visible && this.enPantalla; }

  animar(activo = true) {
    this.continuo = activo;
    this.revisar();
  }

  invalidar() {
    if (this.continuo || this.pendiente || !this.puedeCorrer) return;
    this.pendiente = true;
    requestAnimationFrame(() => {
      this.pendiente = false;
      this.dibujar(0);            // un unico fotograma, sin avanzar el estado
    });
  }

  revisar() {
    if (this.continuo && this.puedeCorrer) this.arrancar();
    else this.parar();
  }

  arrancar() {
    if (this.id) return;
    this.anterior = null;
    this.id = requestAnimationFrame(this.marco);
  }

  parar() {
    if (!this.id) return;
    cancelAnimationFrame(this.id);
    this.id = 0;
  }

  marco = ahora => {
    if (this.anterior === null) this.anterior = ahora;
    const dt = Math.min(this.dtMaximo, ahora - this.anterior);
    this.anterior = ahora;
    this.actualizar(dt);
    this.dibujar(dt);
    this.id = requestAnimationFrame(this.marco);
  };

  destruir() {
    this.parar();
    this.observador.disconnect();
    document.removeEventListener('visibilitychange', this.alCambiarVisibilidad);
  }
}
