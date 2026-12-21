// Restringir: se expone solo lectura sobre algo mutable.
class SoloLectura<T>(fuente: List<T>) : List<T> by fuente

// Combinar dos capacidades sin una sola línea de reenvío manual.
interface Lector { fun leer(id: String): String? }
interface Escritor { fun escribir(id: String, v: String) }

class Almacen(
    lector: Lector,
    escritor: Escritor
) : Lector by lector, Escritor by escritor
