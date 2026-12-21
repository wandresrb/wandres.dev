open class Base { open fun f(x: Int = 10) = println(x) }
class Hija : Base() { override fun f(x: Int) = println(x * 2) }  // sin default

val b: Base = Hija()
b.f()   // 20: el default 10 sale de Base, el cuerpo de Hija
