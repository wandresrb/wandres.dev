type Effect<A> =
  | { tag: 'none' }
  | { tag: 'run'; id?: string; work: (send: (a: A) => void, signal: AbortSignal) => Promise<void> }
  | { tag: 'merge'; effects: Effect<A>[] }

type Reducer<S, A> = (state: S, action: A) => [S, Effect<A>]

function interpret<A>(effect: Effect<A>, send: (a: A) => void, live: Map<string, AbortController>) {
  switch (effect.tag) {
    case 'none': return
    case 'merge': return effect.effects.forEach(e => interpret(e, send, live))
    case 'run': {
      if (effect.id) live.get(effect.id)?.abort()          // cancelacion por id
      const ctrl = new AbortController()
      if (effect.id) live.set(effect.id, ctrl)
      void effect.work(send, ctrl.signal)
    }
  }
}
