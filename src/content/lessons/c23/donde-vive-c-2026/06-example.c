/* Cabecera pensada como frontera binaria estable */
typedef struct motor motor;              /* tipo opaco: el cliente no ve el layout */

motor      *motor_crear(const char *config);
int         motor_procesar(motor *m, const uint8_t *datos, size_t n);
const char *motor_ultimo_error(const motor *m);   /* propiedad: de la biblioteca */
void        motor_destruir(motor *m);             /* propiedad: la cede el cliente */
