int   tabla[1024];              // .bss   ocupa 0 bytes en el fichero
int   pesos[1024] = {1};        // .data  ocupa 4096 bytes en el fichero
const char saludo[] = "hola";   // .rodata
static int contador;            // .bss   cero implicito por duracion estatica
