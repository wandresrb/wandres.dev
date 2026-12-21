// Solo los lados que me interesan, y la union de dos tipos.
val insetsCabecera = WindowInsets.statusBars
    .union(WindowInsets.displayCutout)
    .only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal)

Row(Modifier.fillMaxWidth().windowInsetsPadding(insetsCabecera)) { Cabecera() }
