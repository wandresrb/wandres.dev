/* Fichero compartido: la escritura persiste en disco */
void *s = mmap(NULL, len, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);
memcpy(s, datos, len);
msync(s, len, MS_SYNC);          /* fuerza el writeback al disco ahora */

/* Fichero privado: la escritura se queda en una copia anonima */
void *p = mmap(NULL, len, PROT_READ | PROT_WRITE, MAP_PRIVATE, fd, 0);
p[0] = 0x7f;                     /* COW: el fichero en disco no cambia */
