// PN-Counter: dos contadores crecientes y una resta en la lectura
function crearPN() {
  return { p: {}, n: {} };
}

function incrementarPN(c, replica, cantidad = 1) {
  return { p: incrementar(c.p, replica, cantidad), n: c.n };
}

function decrementarPN(c, replica, cantidad = 1) {
  return { p: c.p, n: incrementar(c.n, replica, cantidad) };
}

function valorPN(c) {
  return valor(c.p) - valor(c.n);
}

function fusionarPN(a, b) {
  return { p: fusionar(a.p, b.p), n: fusionar(a.n, b.n) };
}
