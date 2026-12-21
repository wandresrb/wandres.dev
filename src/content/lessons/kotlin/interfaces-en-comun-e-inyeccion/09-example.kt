// commonMain
internal expect fun crearAlmacenDeClaves(): AlmacenDeClaves

fun construirServicio(): ServicioDeSesion =
    ServicioDeSesion(almacen = crearAlmacenDeClaves())
