import { immediate, invoke } from 'robot3'

const conCarga = createMachine({
  inactivo: state(transition('PEDIR', 'cargando')),
  cargando: invoke(
    (ctx: Ctx) => fetch('/api/items').then((r) => r.json()),
    transition('done', 'evaluando', reduce((ctx: Ctx, ev: any) => ({ ...ctx, datos: ev.data }))),
    transition('error', 'fallo'),
  ),
  evaluando: state(
    immediate('vacio', guard((ctx: Ctx) => ctx.datos.length === 0)),  // transicion transitoria
    immediate('listo'),                                                // caso por defecto
  ),
  vacio: state(),
  listo: state(),
  fallo: state(transition('REINTENTAR', 'cargando')),
})
