#define DOBLE(x) 2*x
DOBLE(1 + 2)        /* -> 2*1 + 2 = 4, no 6: el argumento se parte */

#define DOBLE(x) 2*(x)
10/DOBLE(5)         /* -> 10/2*(5) = 25, no 1: el resultado se absorbe */

#define DOBLE(x) (2*(x))   /* correcto en ambos contextos */
