func intercambiar<T>(_ a: inout T, _ b: inout T) {
    let temp = a; a = b; b = temp
}
var x = 1, y = 2
intercambiar(&x, &y)          // funciona con Int
var s1 = "a", s2 = "b"
intercambiar(&s1, &s2)        // …y con String, sin reescribir nada
