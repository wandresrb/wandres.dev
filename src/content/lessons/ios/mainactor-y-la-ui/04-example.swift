func desdeFuera() async {
    let modelo = await SesionViewModel()   // hasta el init está aislado
    await modelo.iniciar()                 // salto al actor principal
}
