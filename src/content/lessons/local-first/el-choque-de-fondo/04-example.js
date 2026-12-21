// Dos versiones casi identicas del mismo documento
const a = 'reunion del martes a las diez';
const b = 'reunion del martes a las once';

diferencia(a, b).length;             // unos pocos bytes: se comprime muy bien

// Cifradas, no comparten absolutamente nada explotable
const ca = await cifrar(clave, nonceA, a);
const cb = await cifrar(clave, nonceB, b);
diferencia(ca, cb).length;           // practicamente el tamano entero de cb
