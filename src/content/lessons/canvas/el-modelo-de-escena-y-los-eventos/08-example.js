class Interaccion {
  constructor(canvas, buscar, alEvento) {
    this.canvas = canvas;
    this.buscar = buscar;              // (x, y) -> id o null
    this.emitir = alEvento;            // (tipo, id, detalle) -> void
    this.sobre = null;
    this.pulsadoSobre = null;
    this.ultimoClic = { id: null, t: 0 };
    this.pendiente = null;
    this.inicioPulsacion = null;
    canvas.addEventListener('pointermove', e => { this.pendiente = this.punto(e); });
    canvas.addEventListener('pointerleave', () => { this.pendiente = null; this.salir(); });
    canvas.addEventListener('pointerdown', e => this.abajo(e));
    canvas.addEventListener('pointerup', e => this.arriba(e));
  }

  punto(e) {
    const caja = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - caja.left) * (this.canvas.width / caja.width),
      y: (e.clientY - caja.top) * (this.canvas.height / caja.height),
      t: e.timeStamp,
      idPuntero: e.pointerId,
      tipo: e.pointerType,
    };
  }

  salir() {
    if (this.sobre !== null) { this.emitir('salir', this.sobre); this.sobre = null; }
  }

  // Se llama una vez por fotograma, no por evento
  actualizar() {
    if (!this.pendiente) return;
    const p = this.pendiente;
    this.pendiente = null;
    const id = this.buscar(p.x, p.y);
    if (id !== this.sobre) {
      if (this.sobre !== null) this.emitir('salir', this.sobre);
      this.sobre = id;
      if (id !== null) this.emitir('entrar', id);
      this.canvas.style.cursor = id !== null ? 'pointer' : 'default';
    }
    if (this.inicioPulsacion) this.emitir('arrastrar', this.pulsadoSobre, p);
  }

  abajo(e) {
    const p = this.punto(e);
    this.canvas.setPointerCapture(e.pointerId);
    this.pulsadoSobre = this.buscar(p.x, p.y);
    this.inicioPulsacion = p;
    if (this.pulsadoSobre !== null) this.emitir('pulsar', this.pulsadoSobre, p);
  }

  arriba(e) {
    const p = this.punto(e);
    const id = this.buscar(p.x, p.y);
    const movido = this.inicioPulsacion
      ? Math.hypot(p.x - this.inicioPulsacion.x, p.y - this.inicioPulsacion.y) > 4
      : false;
    if (!movido && id !== null && id === this.pulsadoSobre) {
      const doble = id === this.ultimoClic.id && p.t - this.ultimoClic.t < 300;
      this.emitir(doble ? 'dobleclic' : 'clic', id, p);
      this.ultimoClic = doble ? { id: null, t: 0 } : { id, t: p.t };
    }
    if (this.inicioPulsacion && movido) this.emitir('soltar', this.pulsadoSobre, p);
    this.canvas.releasePointerCapture(e.pointerId);
    this.pulsadoSobre = null;
    this.inicioPulsacion = null;
  }
}
