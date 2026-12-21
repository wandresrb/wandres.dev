// Cada replica comprueba la regla y la respeta. El total no.
function decrementarSiHay(c, replica, cantidad = 1) {
  if (valorPN(c) - cantidad < 0) return { ok: false, estado: c };
  return { ok: true, estado: decrementarPN(c, replica, cantidad) };
}

const base = incrementarPN(crearPN(), "almacen", 1); // queda una unidad

const enAna = decrementarSiHay(base, "ana"); // ok: true, Ana ve 0
const enBen = decrementarSiHay(base, "ben"); // ok: true, Ben ve 0

valorPN(fusionarPN(enAna.estado, enBen.estado)); // -1
