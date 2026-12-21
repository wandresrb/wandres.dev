function activar(opciones: { activo: boolean }): void {
  opciones.activo = true; // muta el objeto del llamador, no una copia local
}
const base = { activo: false };
activar(base);
base.activo; // true: la funcion cambio algo que el llamador creia intacto
