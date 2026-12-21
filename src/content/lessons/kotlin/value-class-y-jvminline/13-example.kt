@JvmInline value class Milisegundos(val valor: Long)

// renombrar el campo a "ms" rompe a los consumidores ya compilados
// aunque el codigo fuente que los produjo siga compilando sin cambios
