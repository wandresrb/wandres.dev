thread_local int profundidad = 0;      /* una copia por hilo, sin sincronizar */
static thread_local char buffer[256];  /* util para formateo temporal */
