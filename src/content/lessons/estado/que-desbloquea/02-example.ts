// La consulta de auditoria no es un informe especial: es leer el almacen
const historia = await almacen.leer('cuenta-42')

for (const e of historia) {
  console.log(e.en, e.tipo, e.actor, e.causadoPor)
}
// 2026-01-04 CuentaAbierta  ana@banco  cmd-8831
// 2026-02-11 DineroRetirado ana@banco  cmd-9120
// 2026-02-11 DineroRetirado sistema    job-nocturno-4  <-- el cargo disputado
