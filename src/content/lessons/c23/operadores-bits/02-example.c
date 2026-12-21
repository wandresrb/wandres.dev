#include <stdint.h>
#include <stdbool.h>

/* Un bit por capacidad: el idioma canonico */
#define CAP_LEER      (1u << 0)   /* 0b0001 */
#define CAP_ESCRIBIR  (1u << 1)   /* 0b0010 */
#define CAP_EJECUTAR  (1u << 2)   /* 0b0100 */
#define CAP_TODAS     (CAP_LEER | CAP_ESCRIBIR | CAP_EJECUTAR)

unsigned caps = CAP_LEER | CAP_ESCRIBIR;

caps |=  CAP_EJECUTAR;                      /* union: activar        */
caps &= ~CAP_ESCRIBIR;                      /* diferencia: apagar    */
caps ^=  CAP_LEER;                          /* conmutar              */
bool puede = (caps & CAP_EJECUTAR) != 0;    /* interseccion: probar  */
