// Catastrofica: (a+)+ sobre una entrada que no encaja produce retroceso exponencial
const mala = /^(\w+\s?)+$/;
mala.test('a'.repeat(30) + '!');   // puede tardar segundos

// Equivalente lineal
const buena = /^\w+(?:\s\w+)*\s?$/;
