function convienePrecargar() {
  const c = navigator.connection;
  if (!c) return true;                       // sin informacion, asumimos que si
  if (c.saveData) return false;              // el usuario ha pedido ahorrar datos
  if (/^(slow-)?2g$/.test(c.effectiveType)) return false;
  return true;
}

if (convienePrecargar()) {
  precargarRutaProbable();
}
