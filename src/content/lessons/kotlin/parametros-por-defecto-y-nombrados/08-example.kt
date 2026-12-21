fun trazar(a: Int, b: Int, c: Int) = println("$a $b $c")

var n = 0
fun sig(etq: String): Int { println("evaluo $etq"); return ++n }

trazar(c = sig("c"), a = sig("a"), b = sig("b"))
// Imprime: evaluo c, evaluo a, evaluo b  --> luego "2 3 1"
