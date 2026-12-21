// En un objetivo monolítico esto compila sin protestar
struct AjustesState { var tema: Tema }        // internal, o sea: visible en toda la app

// ...y trescientos archivos más allá, en otra "carpeta"
func pintarPerfil(ajustes: AjustesState) { }  // acoplamiento invisible, cero errores
