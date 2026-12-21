/* Izquierda: el orden importa en resta y division */
100 - 20 - 5      /* 75, no 85 */

/* Derecha: la cadena de asignaciones se resuelve del final al principio */
int a, b, c;
a = b = c = 0;    /* c primero, luego b, luego a */

/* Derecha: el condicional anidado se lee como una cadena si-si no */
const char *nivel = n > 90 ? "alto"
                  : n > 50 ? "medio"
                  : "bajo";
