// Cadenas con cantidad variable, que respetan las reglas del idioma
val aviso = context.resources.getQuantityString(R.plurals.mensajes, 3, 3)

// Un color simple frente a una lista de estados
val fijo = ContextCompat.getColor(context, R.color.primario)
val porEstado = ContextCompat.getColorStateList(context, R.color.texto_boton)

// Acceso por nombre: funciona, pero rompe la poda de recursos
val id = context.resources.getIdentifier("icono_1", "drawable", context.packageName)
