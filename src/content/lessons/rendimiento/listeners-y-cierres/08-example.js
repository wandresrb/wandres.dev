export class Componente {
  #control = new AbortController();
  #observador = null;
  #intervalo = 0;

  async montar(raiz) {
    const { signal } = this.#control;

    // Todos los listeners con la misma senal.
    window.addEventListener('resize', this.#alRedimensionar,
                            { signal, passive: true });
    document.addEventListener('keydown', this.#alTecla, { signal });
    raiz.addEventListener('click', this.#alClic, { signal });

    // Los observadores no aceptan senal: se desconectan a mano.
    this.#observador = new ResizeObserver(this.#alRedimensionar);
    this.#observador.observe(raiz);

    // Los temporizadores tampoco.
    this.#intervalo = setInterval(this.#refrescar, 30000);

    // fetch si acepta la senal: al abortar, la peticion se cancela
    // y su cadena de promesas deja de retener nada.
    try {
      const respuesta = await fetch('/api/datos', { signal });
      this.datos = await respuesta.json();
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
    }
  }

  destruir() {
    this.#control.abort();          // los tres listeners y el fetch
    this.#observador?.disconnect();
    clearInterval(this.#intervalo);
    this.#observador = null;
  }

  #alRedimensionar = () => { /* ... */ };
  #alTecla = (e) => { /* ... */ };
  #alClic = (e) => { /* ... */ };
  #refrescar = () => { /* ... */ };
}
