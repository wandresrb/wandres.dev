AnimatedVisibility(
    visible = hayError,
    enter = fadeIn() + expandVertically(),
    exit = fadeOut() + shrinkVertically(),
) {
    TarjetaDeError(mensaje)
}
