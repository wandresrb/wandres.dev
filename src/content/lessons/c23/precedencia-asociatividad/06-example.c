size_t total = sizeof cabecera + carga;   /* (sizeof cabecera) + carga */
int ok = !error & mascara;                /* (!error) & mascara: casi nunca es lo que quieres */
int v = (calcular(), respaldo);           /* descarta el primero, devuelve el segundo */

/* El condicional es mas debil que casi todo lo que lleva dentro */
int m = a > b ? a : b;          /* correcto: las relaciones se agrupan primero */
int t = flag ? 1 : 2 + 3;       /* es flag ? 1 : (2 + 3), no (flag ? 1 : 2) + 3 */

/* Asignacion dentro de condicion: legal, casi siempre un typo */
if (x = y) { }                  /* asigna y evalua; el compilador avisa */
if ((x = y) != 0) { }           /* si era intencional, hazlo evidente */
