// archivo.h (lo que ve el usuario)
typedef struct Conexion Conexion;   // declaración adelantada, sin campos
Conexion *conexion_abrir(const char *host);
void      conexion_cerrar(Conexion *c);
int       conexion_enviar(Conexion *c, const char *msg);

// archivo.c (privado)
struct Conexion {                    // la definición real, oculta
    int socket;
    char buffer[4096];
    // …
};
