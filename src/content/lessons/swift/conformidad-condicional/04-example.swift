let matriz: [[Int]] = [[1, 2], [3]]
matriz == [[1, 2], [3]]              // true: Equatable en cascada

let conjunto: Set<[String?]> = [["a", nil]]   // Hashable en cascada
