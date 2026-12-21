// Sin ayudas: el anidamiento crece con cada paso
val salida = validar(entrada).flatMap { v ->
    autorizar(v).flatMap { a ->
        ejecutar(a)
    }
}

// Con un ambito de interrupcion: vuelve a leerse como una secuencia
fun procesar(entrada: Entrada): Either<ErrorProceso, Recibo> = either {
    val v = validar(entrada).bind()
    val a = autorizar(v).bind()
    ejecutar(a).bind()
}
