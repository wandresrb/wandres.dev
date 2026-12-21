#define LEER   (1u << 0)   // 0b001
#define ESCRIBIR (1u << 1) // 0b010
#define EJECUTAR (1u << 2) // 0b100

unsigned permisos = LEER | ESCRIBIR;   // activar dos flags
permisos |=  EJECUTAR;                  // activar uno
permisos &= ~ESCRIBIR;                  // desactivar uno
bool puede_leer = permisos & LEER;      // comprobar
