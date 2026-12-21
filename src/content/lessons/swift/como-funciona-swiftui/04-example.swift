@resultBuilder
public struct ViewBuilder {
    public static func buildBlock() -> EmptyView
    public static func buildBlock<C: View>(_ c: C) -> C
    public static func buildBlock<C0: View, C1: View>(_ c0: C0, _ c1: C1) -> TupleView<(C0, C1)>
    // ... y así sucesivamente
}
