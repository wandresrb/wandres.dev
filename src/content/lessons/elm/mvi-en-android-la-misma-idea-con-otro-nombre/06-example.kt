// La variante fiel: la transicion devuelve modelo y efectos, como la tupla de Elm
sealed interface Efecto {
    data object PedirHecho : Efecto
}

fun actualizar(modelo: Estado, evento: Intencion): Next<Estado, Efecto> = when (evento) {
    is Intencion.Incrementar ->
        Next.next(modelo.copy(cuenta = modelo.cuenta + 1))

    is Intencion.PedirDato ->
        Next.next(modelo.copy(cargando = true), setOf(Efecto.PedirHecho))

    is Intencion.DatoRecibido ->
        Next.next(modelo.copy(cargando = false, hecho = evento.texto))

    is Intencion.Fallo ->
        Next.next(modelo.copy(cargando = false, error = evento.causa))
}
