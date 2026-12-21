struct marco { uint8_t datos[4096]; uint32_t crc; };

void ejemplo(struct marco *destino, const struct marco *origen)
{
    *destino = *origen;                 /* asignacion de estructura: memcpy */
    struct marco local = {};            /* inicializador vacio de C23: memset */
    uint8_t tabla[512] = { 1, 2, 3 };   /* el resto se pone a cero: memset */
    (void)local; (void)tabla;
}
