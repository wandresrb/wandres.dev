// Lo que poda el BUNDLER: el modulo entero.
// Si formato.js no se importa desde ninguna entrada, no existe en el bundle,
// por muchas funciones utiles que contenga.

// Lo que poda el MINIFICADOR: el interior de lo que sobrevivio.
function saludar(nombre) {
  const sinUsar = calcular()    // variable muerta -> fuera
  if (false) { registrar() }    // rama constante -> fuera
  return 'Hola ' + nombre       // lo unico que queda
}
