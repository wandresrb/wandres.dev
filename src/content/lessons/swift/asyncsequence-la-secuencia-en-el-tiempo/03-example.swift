protocol AsyncSequence {
    associatedtype Element
    associatedtype AsyncIterator: AsyncIteratorProtocol where AsyncIterator.Element == Element
    associatedtype Failure: Error                 // Swift 6, SE-0421
    func makeAsyncIterator() -> AsyncIterator
}

protocol AsyncIteratorProtocol {
    mutating func next() async throws -> Element?
}
