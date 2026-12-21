// Las tres leyes que debe cumplir cualquier fusion sobre estados
const leyes = {
  conmutativa: (f, a, b) => f(a, b) === f(b, a),
  asociativa: (f, a, b, c) => f(f(a, b), c) === f(a, f(b, c)),
  idempotente: (f, a) => f(a, a) === a,
};

const max = (a, b) => Math.max(a, b);
const suma = (a, b) => a + b;

leyes.idempotente(max, 43);  // true  -> converge, y 43 con 43 da 43
leyes.idempotente(suma, 43); // false -> preserva, y reenviar duplica
