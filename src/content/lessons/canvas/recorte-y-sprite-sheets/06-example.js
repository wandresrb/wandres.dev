class Animacion {
  constructor(marcos, fps = 12, bucle = true) {
    this.marcos = marcos;       // ['nave-1', 'nave-2', ...]
    this.duracion = 1000 / fps;
    this.bucle = bucle;
    this.transcurrido = 0;
    this.terminada = false;
  }
  actualizar(dt) {
    if (this.terminada) return;
    this.transcurrido += dt;
    const total = this.duracion * this.marcos.length;
    if (!this.bucle && this.transcurrido >= total) {
      this.transcurrido = total - 1;
      this.terminada = true;
    }
  }
  get marco() {
    const i = Math.floor(this.transcurrido / this.duracion) % this.marcos.length;
    return this.marcos[i];
  }
}
