func sumar<T: Numeric>(_ xs: [T]) -> T {
    var acc = T.zero
    for x in xs { acc += x }
    return acc
}

let total = sumar([1, 2, 3])   // el optimizador genera sumar especializada para Int
