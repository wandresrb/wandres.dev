@RequiresApi(Build.VERSION_CODES.TIRAMISU)
@Composable
fun FondoOndulado(color: Color, modifier: Modifier = Modifier) {
    val shader = remember { RuntimeShader(FUENTE) }
    val tiempo = rememberInfiniteTransition(label = "onda").animateFloat(
        initialValue = 0f,
        targetValue = 6.28f,
        animationSpec = infiniteRepeatable(tween(4000, easing = LinearEasing)),
        label = "t",
    )

    Box(
        modifier.drawWithCache {
            shader.setFloatUniform("uSize", size.width, size.height)
            shader.setColorUniform("uColor", color.toArgb())
            val pincel = ShaderBrush(shader)
            onDrawBehind {
                shader.setFloatUniform("uTime", tiempo.value)
                drawRect(pincel)
            }
        }
    )
}
