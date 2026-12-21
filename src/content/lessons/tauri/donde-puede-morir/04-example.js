try {
  const p = await invoke('cargar_proyecto', { proyectoId: id });
  pintar(p);
} catch (e) {
  // 5 · un estado legítimo: el core lo dijo con un código. Nivel 18.
  if (e && typeof e === 'object' && 'code' in e) {
    switch (e.code) {
      case 'NO_EXISTE':   return avisar('Ese proyecto ya no está.');
      case 'SIN_PERMISO': return avisar('No tengo acceso a esa carpeta.');
      default:            return avisar('No se pudo abrir. ' + e.message);
    }
  }
  // 1 a 4 y 6 · no es un estado del mundo: es un fallo nuestro.
  registrar('invoke cargar_proyecto falló fuera de contrato', e);
  throw e;   // que se vea en desarrollo; en producción lo recoge el registro
}
