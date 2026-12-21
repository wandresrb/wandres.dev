fun suma(vararg n: Int): Int = n.sum()      // n es IntArray: sin boxing
fun <T> primero(vararg t: T): T = t.first() // t es Array<out T>: con boxing
