typedef struct {
    unsigned tipo      : 4;    // 16 categorias
    unsigned marcado   : 1;    // recolector de basura
    unsigned inmutable : 1;
    unsigned reservado : 26;
    uint32_t refs;
} Cabecera;

static_assert(sizeof(Cabecera) == 8, "el empaquetado cambio de forma");
