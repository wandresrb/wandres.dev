void *base = obtener_buffer();

// unsigned char *p = base + 16;   // extension, no C estandar
unsigned char *p = (unsigned char *)base + 16;   // portable y explicito
