// version 1 de la libreria
operator fun Presupuesto.plus(otro: Presupuesto): Presupuesto = ...

// version 2 anade la variante asignadora
operator fun Presupuesto.plusAssign(otro: Presupuesto) { ... }

// en el codigo del consumidor, que no ha cambiado
var total = Presupuesto.CERO
total += mensual        // deja de compilar: ambiguedad
