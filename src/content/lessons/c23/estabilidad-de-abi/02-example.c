/* Version 1.0 de la cabecera publica */
struct Conexion { int fd; int estado; };            /* estado en el offset 4 */

/* Version 1.1: parece inocuo, es catastrofico */
struct Conexion { int fd; int reintentos; int estado; };  /* estado en el 8 */
