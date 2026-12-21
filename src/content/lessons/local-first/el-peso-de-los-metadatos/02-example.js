// Un elemento tipico de un CRDT de secuencia
const elemento = {
  id: { agente: "a7", seq: 10432 },   // identidad global e inmutable
  izquierda: { agente: "b1", seq: 88 }, // vecino en el momento de insertar
  derecha: { agente: "a7", seq: 10431 },
  contenido: "h",                      // un solo caracter
  borrado: false,                      // lapida cuando pasa a true
};
