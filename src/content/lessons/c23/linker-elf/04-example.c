// exportar explícitamente solo la API pública
__attribute__((visibility("default"))) int api_publica(void);
// compilar con -fvisibility=hidden oculta el resto por defecto
