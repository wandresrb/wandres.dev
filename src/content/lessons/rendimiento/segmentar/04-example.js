function condicionesRed() {
  const c = navigator.connection;
  if (!c) return { tipo: 'desconocido' };
  return {
    tipo: c.effectiveType,          // 'slow-2g' | '2g' | '3g' | '4g'
    ahorroDatos: c.saveData === true,
  };
}
