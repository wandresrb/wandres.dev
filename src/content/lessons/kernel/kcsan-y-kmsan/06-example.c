/* excluir una funcion entera de la comprobacion */
__no_kmsan_checks void ruta_sensible(void) { ... }

/* comprobar a mano que un buffer esta inicializado antes de usarlo */
kmsan_check_memory(ptr, size);

/* declarar inicializada memoria que KMSAN no puede seguir, con cuidado */
kmsan_unpoison_memory(ptr, size);
