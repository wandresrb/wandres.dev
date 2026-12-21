#define CUADRADO(x) x * x
CUADRADO(2 + 3)          // → 2 + 3 * 2 + 3 = 11, ¡no 25!

#define CUADRADO(x) ((x) * (x))   // paréntesis: → ((2+3)*(2+3)) = 25
CUADRADO(i++)                     // → ((i++)*(i++)): i++ dos veces, ¡UB!
