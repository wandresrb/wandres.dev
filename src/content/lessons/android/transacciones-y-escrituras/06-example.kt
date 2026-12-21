// Mal: mil transacciones implícitas, mil promesas de durabilidad.
articulos.forEach { dao.guardarUno(it) }

// Bien: una transacción, una sentencia preparada reutilizada.
dao.guardar(articulos)
