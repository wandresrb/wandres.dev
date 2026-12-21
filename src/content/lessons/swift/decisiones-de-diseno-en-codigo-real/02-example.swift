extension Dictionary {
    @inlinable
    public subscript(
        key: Key,
        default defaultValue: @autoclosure () -> Value
    ) -> Value {
        @inline(__always) get { ... }
        _modify { ... }
    }
}
