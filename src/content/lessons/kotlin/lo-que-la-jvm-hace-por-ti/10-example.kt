interface Formato { fun render(v: Int): String }
class Decimal : Formato { override fun render(v: Int) = v.toString() }
class Hexadecimal : Formato { override fun render(v: Int) = v.toString(16) }

fun procesar(fs: List<Formato>, n: Int): Int {
    var total = 0
    for (f in fs) total += f.render(n).length
    return total
}
