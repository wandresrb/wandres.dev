val nombre = entrada.trim().takeIf { it.isNotBlank() } ?: "anonimo"

val ficheroValido = ruta
    .takeIf { it.exists() }
    ?.takeUnless { it.length() == 0L }

val descuento = pedido.takeIf { it.total > 100 }?.let { calcularDescuento(it) }
