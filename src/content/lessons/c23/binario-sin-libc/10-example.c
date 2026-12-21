static int es_error(long r) { return r < 0 && r >= -4095; }
/* errno no existe aqui: lo que la libc hace es traducir este rango */
