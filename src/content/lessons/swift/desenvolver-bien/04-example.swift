func saludar(_ apodo: String?) {
    if let apodo {           // el nuevo apodo es String y tapa al parámetro
        print("Hola, \(apodo)")
    }
    // aquí apodo vuelve a ser String? porque el ligado ya no está vigente
}
