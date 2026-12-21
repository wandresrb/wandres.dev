function persistir(store, clave, pordefecto) {
  const inicial = { ...pordefecto, ...leer(clave) } // rehydrate
  store.setState(inicial)

  let temporizador
  store.subscribe((estado) => {           // dehydrate en cada cambio
    clearTimeout(temporizador)
    temporizador = setTimeout(() => {
      localStorage.setItem(clave, JSON.stringify(estado))
    }, 300)                               // debounce: escribe tras la calma
  })
}
