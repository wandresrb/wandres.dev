// utils.c
static int estado = 0;             // privado: ningún otro .c lo ve
static void ayudante(void) { }     // función interna del módulo
int api_publica(void) { return 0; } // exportada
