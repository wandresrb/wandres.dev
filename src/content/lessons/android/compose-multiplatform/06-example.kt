// commonMain: los recursos se resuelven en tiempo de composicion
@Composable
fun Cabecera() {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Image(painterResource(Res.drawable.logo), contentDescription = null)
        Spacer(Modifier.width(8.dp))
        Text(stringResource(Res.string.titulo_suscripcion))
    }
}
