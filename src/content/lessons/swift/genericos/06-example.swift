func maximo<T: Comparable>(_ lista: [T]) -> T? {
    lista.max()
}
print(maximo([3, 9, 2]))          // Optional(9)
print(maximo(["a", "z", "m"]))    // Optional("z")
