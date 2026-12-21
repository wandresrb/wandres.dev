/* declaracion adelantada: legal en C23 porque el tipo ya se conoce */
enum Estado : uint8_t;

struct Sesion { enum Estado s; };   /* usable aunque la lista aun no exista */

enum Estado : uint8_t { INACTIVO, CARGANDO, LISTO, CERRADO };
