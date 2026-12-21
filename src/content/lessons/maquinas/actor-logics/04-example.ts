import { fromObservable } from 'xstate'
import { interval, map } from 'rxjs'

const reloj = fromObservable(({ input }: { input: { periodo: number } }) =>
  interval(input.periodo).pipe(map((n) => ({ tick: n }))),
)
