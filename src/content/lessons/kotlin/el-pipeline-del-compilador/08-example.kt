// El tipo de retorno de ambas se necesita para resolver la otra.
fun a() = b()
fun b() = a()   // error: dependencia ciclica en la inferencia
