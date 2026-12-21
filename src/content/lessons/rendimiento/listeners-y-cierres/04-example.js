// NO funciona: cada .bind() crea una funcion NUEVA.
window.addEventListener('resize', this.recolocar.bind(this));
window.removeEventListener('resize', this.recolocar.bind(this));

// NO funciona: cada flecha es una funcion nueva.
window.addEventListener('resize', () => this.recolocar());
window.removeEventListener('resize', () => this.recolocar());
