@Observable
final class Contador {
    var n = 0                     // signal
    var doble: Int { n * 2 }      // derivacion
}
// La vista que lee `doble` es el efecto: se resuscribe por leer, no por declararlo
