/* Antes: la firma miente y no hay dos instancias posibles */
void registrar(const char *msg);

/* Despues: el estado es un parametro, y hay tantos registros como quieras */
typedef struct Registro Registro;
Registro *registro_crear(FILE *destino, int nivel);
void      registro_escribir(Registro *r, const char *msg);
void      registro_destruir(Registro *r);
