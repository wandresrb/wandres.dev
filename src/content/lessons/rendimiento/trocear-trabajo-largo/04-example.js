const control = new AbortController();
const { completado, procesados } = await recorrerCediendo(
  registros,
  (r) => indexar(r),
  { presupuestoMs: 40, senal: control.signal }
);
