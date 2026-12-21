class ErrorDeDominio : RuntimeException {
    constructor(mensaje: String) : super(mensaje)
    constructor(mensaje: String, causa: Throwable) : super(mensaje, causa)
}
