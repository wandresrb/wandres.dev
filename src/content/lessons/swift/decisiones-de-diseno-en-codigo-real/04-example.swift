var conteo: [String: Int] = [:]
for palabra in palabras {
    conteo[palabra, default: 0] += 1
}
