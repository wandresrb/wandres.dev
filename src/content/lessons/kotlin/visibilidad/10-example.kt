internal class DetalleInterno

class Fachada {
    // fun crear(): DetalleInterno = DetalleInterno()   // error: expone un tipo internal
    internal fun crear(): DetalleInterno = DetalleInterno()   // coherente
}
