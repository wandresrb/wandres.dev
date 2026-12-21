func leer() {
    let fichero = Fichero(ruta: "/tmp/datos")
    let puntero = fichero.punteroCrudo        // ultimo uso de `fichero`
    procesar(puntero)                         // el objeto puede estar ya destruido
}

func leerBien() {
    let fichero = Fichero(ruta: "/tmp/datos")
    withExtendedLifetime(fichero) {
        procesar(fichero.punteroCrudo)        // vida garantizada dentro del bloque
    }
}
