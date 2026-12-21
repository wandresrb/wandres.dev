// Correcto: una sola instancia, registrada y retirada
private val oyente = ActionListener { manejar(it) }

fun conectar() = boton.addActionListener(oyente)
fun desconectar() = boton.removeActionListener(oyente)
