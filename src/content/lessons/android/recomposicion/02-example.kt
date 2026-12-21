@Composable
fun Pantalla(titulo: String, contador: Int) {   // ambito A
    Column {
        Cabecera(titulo)                        // ambito B
        Text(text = "Total: $contador")         // la lectura ocurre aqui, en A
        PieDePagina()                           // ambito C
    }
}
