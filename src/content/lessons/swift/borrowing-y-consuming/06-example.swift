func enviar(_ carga: consuming [UInt8]) { /* ... */ }

func rutina() {
    var carga = generar()
    ajustar(&carga)
    enviar(consume carga)   // fin explicito de la vida de la variable
    // print(carga)         // ERROR: uso despues de consumir
}
