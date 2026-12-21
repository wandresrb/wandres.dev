class RelojSimulado {
  private ahora = 0
  private siguienteId = 0
  private tareas = new Map<number, { en: number; fn: () => void }>()

  setTimeout(fn: () => void, ms: number) {
    const id = this.siguienteId++
    this.tareas.set(id, { en: this.ahora + ms, fn })
    return id
  }

  clearTimeout(id: number) { this.tareas.delete(id) }

  avanzar(ms: number) {
    this.ahora += ms
    const vencidas = [...this.tareas].filter(([, t]) => t.en <= this.ahora)
    for (const [id, tarea] of vencidas.sort((a, b) => a[1].en - b[1].en)) {
      this.tareas.delete(id)
      tarea.fn()
    }
  }
}

const reloj = new RelojSimulado()
const actor = createActor(sesion, { clock: reloj }).start()

actor.send({ type: 'ENTRAR', usuario: 'ana', clave: 'secreta' })
expect(actor.getSnapshot().matches('verificando')).toBe(true)

reloj.avanzar(30_000)                                   // caduca el plazo
expect(actor.getSnapshot().matches('expirado')).toBe(true)
