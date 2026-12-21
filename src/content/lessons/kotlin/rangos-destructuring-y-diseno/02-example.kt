// firmas de la libreria estandar, simplificadas
public operator fun <T : Comparable<T>> T.rangeTo(that: T): ClosedRange<T>
public operator fun <T : Comparable<T>> T.rangeUntil(that: T): OpenEndRange<T>

val temporada = inicio..fin                 // inicio.rangeTo(fin)
val jornada = apertura..<cierre             // apertura.rangeUntil(cierre)
