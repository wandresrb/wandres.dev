class Panel {
  constructor(raiz) {
    this.raiz = raiz;
    this.datos = new Array(50000).fill({ campo: 'valor' });
    window.addEventListener('resize', () => this.recolocar());
  }
  recolocar() { /* ... */ }
  destruir() { this.raiz.remove(); }
}
