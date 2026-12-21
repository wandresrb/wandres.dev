import { createMachine, state, transition, guard, reduce, interpret } from 'robot3'

type Ctx = { intentos: number; datos: string[]; error: string | null }

const maquina = createMachine(
  {
    inactivo: state(transition('PEDIR', 'cargando')),
    cargando: state(
      transition('RESUELTO', 'listo', reduce((ctx: Ctx, ev: any) => ({ ...ctx, datos: ev.datos }))),
      transition('FALLADO', 'fallo', reduce((ctx: Ctx, ev: any) => ({ ...ctx, error: ev.error }))),
    ),
    listo: state(transition('PEDIR', 'cargando')),
    fallo: state(
      transition('REINTENTAR', 'cargando',
        guard((ctx: Ctx) => ctx.intentos < 3),
        reduce((ctx: Ctx) => ({ ...ctx, intentos: ctx.intentos + 1 })),
      ),
    ),
  },
  (): Ctx => ({ intentos: 0, datos: [], error: null }),
)

const servicio = interpret(maquina, (s) => pintar(s.machine.current, s.context))
servicio.send('PEDIR')
