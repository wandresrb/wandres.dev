class Panel {
  // Campo de clase: se crea una sola vez por instancia y su
  // identidad es estable, asi que removeEventListener funciona.
  #alRedimensionar = () => this.recolocar();

  montar() {
    window.addEventListener('resize', this.#alRedimensionar);
  }
  destruir() {
    window.removeEventListener('resize', this.#alRedimensionar);
  }
}
