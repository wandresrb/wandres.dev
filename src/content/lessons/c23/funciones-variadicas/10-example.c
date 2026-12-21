// 1. Array explicito: el compilador comprueba tipo y numero
int suma_arr(const int *v, size_t n);

// 2. Struct de opciones con inicializadores designados (C99/C23)
typedef struct { int reintentos; bool verboso; } Opciones;
void conectar(const char *host, Opciones o);
conectar("a.b", (Opciones){ .reintentos = 3 });

// 3. Macro variádica con __VA_OPT__ (C23) sobre una funcion tipada
#define LOG(fmt, ...) log_msg("%s:%d " fmt, __FILE__, __LINE__ __VA_OPT__(,) __VA_ARGS__)
