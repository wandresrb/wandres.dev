// redis/src/sds.h, esencia: la cabecera va ANTES del puntero que se entrega.
struct sdshdr8 {
    uint8_t       len;      // longitud usada
    uint8_t       alloc;    // capacidad total
    unsigned char flags;    // que variante de cabecera es esta
    char          buf[];    // ESTA direccion es la que recibe el usuario
};

// Del puntero publico a su cabecera: retroceder el tamano de la cabecera.
#define SDS_HDR(T, s) ((struct sdshdr##T *)((s) - sizeof(struct sdshdr##T)))
