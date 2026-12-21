// Esto es una proposición: su valor no depende de nada externo.
const p = 7 % 2 === 1              // siempre true

// Esto NO lo es: el mismo texto vale distinto en cada llamada.
const q = () => Date.now() % 2 === 0   // ni verdadero ni falso: depende

// Y esto es un predicado: le falta fijar la variable.
const esGrande = (x: number) => x > 3
