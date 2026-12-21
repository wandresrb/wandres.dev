int x = INT_MAX + 1;        // desbordamiento de entero CON signo → UB
arr[10];                     // acceso fuera de límites → UB
*p;                          // dereferenciar puntero nulo/colgante → UB
int y; use(y);               // leer variable no inicializada → UB
1 << 40;                     // desplazar más que el ancho del tipo → UB
a / 0;                       // división por cero → UB
// data race entre hilos sin sincronizar → UB
