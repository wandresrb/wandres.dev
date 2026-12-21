extension VerticalAlignment {
    private enum CentroDelIcono: AlignmentID {
        static func defaultValue(in d: ViewDimensions) -> CGFloat {
            d[VerticalAlignment.center]
        }
    }
    static let centroDelIcono = VerticalAlignment(CentroDelIcono.self)
}
