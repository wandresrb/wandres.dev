beforeEach(async () => {
  servidorFalso.reiniciar()
  localStorage.clear()
  pantalla = montarCaja()          // render aislado del componente
})

afterEach(() => {
  pantalla.unmount()
})
