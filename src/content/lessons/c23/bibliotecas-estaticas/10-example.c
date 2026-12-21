/* plugin_jpeg.c: nadie referencia nada de este fichero por su nombre */
__attribute__((constructor))
static void registrar(void) {
    formato_registrar(&FORMATO_JPEG);   /* jamas se ejecuta desde un .a */
}
