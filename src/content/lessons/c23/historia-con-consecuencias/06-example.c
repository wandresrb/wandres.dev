/* Antes: macro sin tipo, evaluada por el preprocesador */
#define TAM_BUF 4096
#define NULO ((void *)0)

/* C23: constantes con tipo y un puntero nulo que el compilador entiende */
constexpr size_t tam_buf = 4096;
char *p = nullptr;

/* C23: enumeracion con tipo subyacente fijo y anchura garantizada */
enum estado : uint8_t { INACTIVO, LISTO, ERROR };
