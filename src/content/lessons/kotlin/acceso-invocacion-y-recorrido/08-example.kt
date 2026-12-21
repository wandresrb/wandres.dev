data class Rect(val x0: Int, val y0: Int, val x1: Int, val y1: Int) {
    operator fun contains(p: Punto): Boolean = p.x in x0..x1 && p.y in y0..y1
}

if (raton in areaBoton) pulsar()      // areaBoton.contains(raton)
