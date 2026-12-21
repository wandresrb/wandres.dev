func sizeThatFits(
    _ proposal: ProposedViewSize,
    uiView: UITextView,
    context: Context
) -> CGSize? {
    let ancho = proposal.width ?? UIView.noIntrinsicMetric
    let alto = uiView.sizeThatFits(
        CGSize(width: ancho, height: .greatestFiniteMagnitude)
    ).height
    return CGSize(width: ancho, height: alto)
}
