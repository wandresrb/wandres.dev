/* codec_api.h: la cabecera que comparten anfitrion y complemento */
#define CODEC_ABI 3

typedef struct {
    uint32_t    abi;                 /* debe coincidir con CODEC_ABI */
    const char *nombre;
    int  (*abrir)(void **estado, const char *opciones);
    int  (*decodificar)(void *estado, const uint8_t *ent, size_t n, uint8_t *sal);
    void (*cerrar)(void *estado);
} CodecApi;

typedef const CodecApi *(*fn_entrada)(void);   /* el unico simbolo buscado */
