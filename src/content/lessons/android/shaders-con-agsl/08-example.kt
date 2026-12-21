val efecto = remember(shader) {
    RenderEffect
        .createRuntimeShaderEffect(shader, "uContenido")
        .asComposeRenderEffect()
}
Image(
    painter = pintura,
    contentDescription = null,
    modifier = Modifier.graphicsLayer { renderEffect = efecto },
)
