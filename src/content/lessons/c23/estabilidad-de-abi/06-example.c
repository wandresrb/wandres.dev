/* cabecera publica: el cliente no sabe nada del interior */
typedef struct Conexion Conexion;
Conexion *conexion_abrir(const char *host, int puerto);
int       conexion_estado(const Conexion *c);
void      conexion_cerrar(Conexion *c);
