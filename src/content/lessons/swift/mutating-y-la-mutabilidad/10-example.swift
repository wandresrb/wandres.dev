struct Racional {
    var num: Int, den: Int
    mutating func normalizar() {
        let g = maximoComunDivisor(abs(num), abs(den))
        self = Racional(num: num / g, den: den / g)
    }
}
