// El valor se clona, no se referencia
const registro = { id: 7, tags: new Set(["local", "first"]), creado: new Date() };
store.put(registro);

// Un objeto de clase entra, pero sale como objeto plano
class Nota { constructor(t) { this.t = t; } leer() { return this.t; } }
store.put(new Nota("hola"), 1);
// al recuperarlo: { t: "hola" } sin metodo leer
