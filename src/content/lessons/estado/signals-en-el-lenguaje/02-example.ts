const contador = new Signal.State(0)
const doble = new Signal.Computed(() => contador.get() * 2)

contador.get()   // 0
doble.get()      // 0
contador.set(5)
doble.get()      // 10, recalculado en la lectura, no en la escritura
