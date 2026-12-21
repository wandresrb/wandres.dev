typedef struct Bloque Bloque;
struct Bloque { Bloque *anterior; size_t usado, capacidad; unsigned char datos[]; };
