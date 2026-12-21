// conexion.h
typedef struct Conexion Conexion;          // tipo incompleto: solo punteros

Conexion *conexion_abrir(const char *host, int puerto);
void      conexion_cerrar(Conexion *c);
int       conexion_enviar(Conexion *c, const void *datos, size_t n);
