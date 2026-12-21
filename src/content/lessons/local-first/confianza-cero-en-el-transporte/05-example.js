// Cifrar y despues nombrar: el bloque circula sin revelar nada
const clave = generarClave();
const cifrado = await cifrar(clave, bytes);
const nombre = await hash(cifrado);   // el nombre lo es del texto cifrado
// se publica el nombre; la clave viaja aparte, con quien deba leerlo
