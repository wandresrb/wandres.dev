/* Cabecera de un protocolo binario: cada campo con tamano exacto */
enum TipoMensaje : uint8_t { MSG_HOLA = 1, MSG_DATOS = 2, MSG_ADIOS = 3 };
enum Bandera     : uint8_t { F_NINGUNA = 0, F_URGENTE = 1u << 0, F_CIFRADO = 1u << 1 };

struct Cabecera {
    enum TipoMensaje tipo;    /* 1 byte, garantizado */
    enum Bandera     banderas;/* 1 byte, garantizado */
    uint16_t         longitud;
};
static_assert(sizeof(struct Cabecera) == 4, "layout del protocolo");
