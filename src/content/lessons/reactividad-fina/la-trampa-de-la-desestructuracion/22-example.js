get(obj, clave, receptor) {
  if (DESARROLLO && !Observador) {
    console.warn(`lectura reactiva de ${String(clave)} fuera de un ambito rastreado`);
  }
  seguir(fuenteDe(clave));
  return reactivo(Reflect.get(obj, clave, receptor));
}
