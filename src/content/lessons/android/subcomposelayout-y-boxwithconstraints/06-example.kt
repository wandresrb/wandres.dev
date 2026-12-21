BoxWithConstraints {
    // Este cuerpo se compone durante la fase de layout
    if (maxWidth < 480.dp) ColumnaUnica(datos) else DosPaneles(datos)
}
