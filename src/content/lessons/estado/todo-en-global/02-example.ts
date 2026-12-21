// Sintoma tercero: el ciclo de vida equivocado y el parche que genera.
useEffect(() => {
  return () => {
    limpiarFiltrosDelPanel()   // limpieza manual porque el dato vive de mas
    cerrarModalDetalle()       // otra limpieza manual por el mismo motivo
    borrarBorradorNota()       // y otra, y cada una es una que alguien puede olvidar
  }
}, [])
