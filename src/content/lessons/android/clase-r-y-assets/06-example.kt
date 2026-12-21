// La via clasica, a traves del contexto
val texto = context.getString(R.string.saludo)
val conFormato = context.getString(R.string.elementos, 12)
val margen = context.resources.getDimensionPixelSize(R.dimen.margen_lateral)

// En Compose, funciones dedicadas que ademas reaccionan a la configuracion
@Composable
fun Cabecera() {
    Text(text = stringResource(R.string.saludo))
    Icon(painter = painterResource(R.drawable.logo), contentDescription = null)
}
