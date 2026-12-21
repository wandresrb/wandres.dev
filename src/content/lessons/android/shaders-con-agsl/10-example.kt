@Composable
fun FondoDeMarca(color: Color, modifier: Modifier = Modifier) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        FondoOndulado(color, modifier)
    } else {
        Box(modifier.background(Brush.verticalGradient(listOf(color, color.copy(alpha = 0.4f)))))
    }
}
