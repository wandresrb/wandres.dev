struct Latidos: AsyncSequence {
    typealias Element = Int
    let intervalo: Duration
    let total: Int

    struct AsyncIterator: AsyncIteratorProtocol {
        let intervalo: Duration
        let total: Int
        var n = 0

        mutating func next() async -> Int? {
            guard n < total else { return nil }
            try? await Task.sleep(for: intervalo)   // suspension real
            n += 1
            return n
        }
    }

    func makeAsyncIterator() -> AsyncIterator {
        AsyncIterator(intervalo: intervalo, total: total)
    }
}
