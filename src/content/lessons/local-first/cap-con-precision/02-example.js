// La demostracion entera, escrita como un guion de prueba.
particionar(G1, G2);            // se pierde todo mensaje entre los grupos

await escribir(G1.nodo, "v2");  // por disponibilidad, esta llamada TIENE que volver
const leido = await leer(G2.nodo);
// G2 no ha recibido nada sobre la escritura, asi que solo puede devolver "v1".
// Pero la lectura empezo despues de que la escritura terminara:
// no existe orden total compatible con el tiempo real. No es linealizable.
assert(leido === "v1");         // disponible y no consistente
// La unica alternativa era que G2 no respondiera: consistente y no disponible.
