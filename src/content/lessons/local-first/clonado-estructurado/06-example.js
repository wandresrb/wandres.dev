class Nota {
  #secreto = 42;
  constructor(t) { this.texto = t; this.creada = new Date(); }
  get resumen() { return this.texto.slice(0, 20); }
  render() { return `<p>${this.texto}</p>`; }
}

const copia = structuredClone(new Nota("hola"));
copia instanceof Nota;      // false: el prototipo se perdio
copia.creada instanceof Date; // true: Date si esta en el catalogo
copia.resumen;              // "hola": el getter se evaluo y quedo como valor
copia.render;               // undefined: el metodo vivia en el prototipo
