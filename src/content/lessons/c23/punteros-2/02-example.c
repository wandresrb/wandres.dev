int sumar(int a, int b) { return a + b; }
int restar(int a, int b) { return a - b; }

int (*op)(int, int);       // puntero a función que toma (int,int) y devuelve int
op = sumar;
printf("%d\n", op(3, 4));  // 7
op = restar;
printf("%d\n", op(3, 4));  // -1
