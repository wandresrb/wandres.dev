let a: Optional<Int> = Optional.some(42)
let b: Optional<Int> = Optional.none
let c: Int? = 42       // idéntico a la línea de a
let d: Int? = nil      // idéntico a la línea de b

print(a == c, b == d)  // true true
