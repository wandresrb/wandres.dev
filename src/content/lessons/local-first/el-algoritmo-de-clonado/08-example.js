class Documento {
  #interno = 'privado';
  constructor(id) { this.id = id; }
  get titulo() { return 'Doc ' + this.id; }
  renombrar(t) { /* ... */ }
}

const d = new Documento(7);
Object.defineProperty(d, 'oculto', { value: 1, enumerable: false });

const c = structuredClone(d);

c instanceof Documento;                      // false: el prototipo se pierde
typeof c.renombrar;                          // 'undefined'
c.titulo;                                    // undefined: el getter vivia en el prototipo
c.oculto;                                    // undefined: lo no enumerable se descarta
Object.isFrozen(structuredClone(Object.freeze({})));  // false: se pierde el congelado
