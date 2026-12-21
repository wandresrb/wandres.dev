// explicito: nombro exactamente al componente que debe responder
val explicito = Intent(context, DetalleActivity::class.java).apply {
    putExtra(EXTRA_ARTICULO, 42L)
}
startActivity(explicito)

// implicito: describo que quiero, el sistema decide quien puede hacerlo
val implicito = Intent(Intent.ACTION_VIEW).apply {
    data = "https://ejemplo.com/articulo/42".toUri()
}
startActivity(implicito)
