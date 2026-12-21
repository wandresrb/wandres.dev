// El test que hay que escribir antes de arreglar nada:
// forzar la inversion de orden y comprobar que el estado ignora lo viejo.
const lento = defer<Resultado[]>()
const rapido = defer<Resultado[]>()
servicio.buscar.mockImplementationOnce(() => lento.promesa)   // "rea"
servicio.buscar.mockImplementationOnce(() => rapido.promesa)  // "react"

escribir("rea")
escribir("react")
rapido.resolver([itemDeReact])   // llega antes la segunda
lento.resolver([itemDeRea])      // y despues la primera

expect(estado.resultados).toEqual([itemDeReact])  // falla en el codigo ingenuo
