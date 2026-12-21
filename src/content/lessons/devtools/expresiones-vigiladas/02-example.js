// Tamano de una coleccion, que suele ser donde esta el bug
items.length

// Comparacion que decide una rama, evaluada antes de llegar a ella
estado.cargando && !estado.error

// Propiedad anidada que puede ser undefined en cualquier nivel
respuesta?.datos?.usuario?.permisos?.length

// Identidad de un objeto, para detectar si es el mismo o una copia nueva
props.config === configAnterior

// Resumen legible de una estructura grande
JSON.stringify(filtros)

// Cuantos elementos cumplen la condicion problematica
items.filter(i => !i.id).length

// El valor de this, que en callbacks es donde vive la mitad de los bugs
this?.constructor?.name
