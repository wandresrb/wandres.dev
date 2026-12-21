// Dos objetos con el mismo tamano superficial y tamanos retenidos opuestos
const datosCompartidos = new Array(100000).fill('x');

const a = { nombre: 'a', datos: datosCompartidos };
const b = { nombre: 'b', datos: datosCompartidos };

// Tamano superficial de a: unas decenas de bytes. Igual el de b.
// Tamano retenido de a: casi nada, porque si a desaparece,
//   datosCompartidos sigue vivo a traves de b.
// Tamano retenido de b: lo mismo, por el mismo motivo.
// Si eliminas b, el retenido de a pasa a incluir el array entero.

const soloDeC = new Array(100000).fill('y');
const c = { nombre: 'c', datos: soloDeC };
// Tamano superficial de c: identico al de a y al de b.
// Tamano retenido de c: el array entero, porque nadie mas lo referencia.
