// Reaccionar sin re-render: ideal para canvas, animaciones o valores de alta frecuencia.
const unsub = useStore.subscribe((state) => {
  pintarEnCanvas(state.osos)   // corre en cada cambio, sin re-renderizar React
})
