/*
 * Copia como maximo cap-1 bytes de src en dst y termina en cero.
 * Precondiciones: dst apunta a al menos cap bytes validos; cap es mayor que 0;
 *                 src es una cadena valida terminada en cero; no se solapan.
 * Devuelve: longitud que habria necesitado, para detectar truncamiento.
 * Propiedad: el llamante posee dst; la funcion no retiene ningun puntero.
 */
size_t copiar_acotado(char *dst, size_t cap, const char *src);
