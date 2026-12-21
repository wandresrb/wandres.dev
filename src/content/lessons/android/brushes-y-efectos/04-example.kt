val pincelAdaptativo = object : ShaderBrush() {
    override fun createShader(size: Size): Shader =
        LinearGradientShader(
            from = Offset.Zero,
            to = Offset(size.width, size.height),
            colors = listOf(Color(0xFFF5C2E7), Color(0xFF94E2D5)),
        )
}
