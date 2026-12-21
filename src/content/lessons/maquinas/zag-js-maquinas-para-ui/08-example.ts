const servicio = useMachine(menu.machine, {
  id: useId(),                                   // identidad estable entre servidor y cliente
  open: abierto,                                 // propiedad gobernada desde fuera
  onOpenChange: (d) => setAbierto(d.open),       // interceptas el resultado, no la transicion
  onSelect: (d) => ejecutarAccionDeDominio(d.value),
})
