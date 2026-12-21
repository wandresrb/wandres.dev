val ticket = Path().apply {
    val base = Path().apply { addRoundRect(RoundRect(0f, 0f, w, h, CornerRadius(24f))) }
    val muescas = Path().apply {
        addOval(Rect(center = Offset(0f, h / 2f), radius = 18f))
        addOval(Rect(center = Offset(w, h / 2f), radius = 18f))
    }
    op(base, muescas, PathOperation.Difference)
}
