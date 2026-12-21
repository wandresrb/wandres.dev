struct Punto  { double x, y; };            // 16 bytes: viaja en dos registros SSE
struct Matriz { double m[16]; };           // 128 bytes: copia en pila

double norma(struct Punto p);              // barato: sin indireccion ni alias
void   escalar(struct Matriz *m, double k);// caro por valor: pasa puntero
