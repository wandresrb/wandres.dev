// Vector de versiones: un contador por replica, ausente equivale a cero
function unionVV(a, b) {
  const r = { ...a };
  for (const k of Object.keys(b)) r[k] = Math.max(r[k] ?? 0, b[k]);
  return r;
}

function dominaOigual(a, b) {
  return Object.keys(b).every((k) => (a[k] ?? 0) >= b[k]);
}

const dominaEstricto = (a, b) => dominaOigual(a, b) && !dominaOigual(b, a);
const concurrentes = (a, b) => !dominaOigual(a, b) && !dominaOigual(b, a);
