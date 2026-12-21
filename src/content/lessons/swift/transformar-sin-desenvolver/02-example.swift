extension Optional {
    func map<U>(_ transform: (Wrapped) throws -> U) rethrows -> U? {
        switch self {
        case .some(let x): return .some(try transform(x))
        case .none:        return .none
        }
    }
}
