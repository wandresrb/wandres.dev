// a == b  se compila como
a?.equals(b) ?: (b === null)

class Punto(val x: Int, val y: Int) {
    override fun equals(other: Any?): Boolean {      // ya era operator en Any
        if (this === other) return true
        if (other !is Punto) return false
        return x == other.x && y == other.y
    }
    override fun hashCode(): Int = 31 * x + y
}
