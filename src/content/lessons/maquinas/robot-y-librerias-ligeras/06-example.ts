import { createStore } from '@xstate/store'

const almacen = createStore({
  context: { fase: 'inactivo', datos: [] as string[] },
  on: {
    PEDIR: (ctx) => ({ ...ctx, fase: 'cargando' }),          // nadie comprueba desde donde
    RESUELTO: (ctx, ev: { datos: string[] }) => ({ ...ctx, fase: 'listo', datos: ev.datos }),
  },
})

almacen.subscribe((s) => pintar(s.context))
almacen.send({ type: 'PEDIR' })
