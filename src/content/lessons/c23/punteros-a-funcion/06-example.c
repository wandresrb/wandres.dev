typedef int (*BinOp)(int, int);

static int suma(int a, int b)  { return a + b; }
static int resta(int a, int b) { return a - b; }
static int mult(int a, int b)  { return a * b; }

static const BinOp TABLA[] = { suma, resta, mult };

int aplicar(size_t op, int a, int b) {
    if (op >= sizeof TABLA / sizeof TABLA[0]) return 0;   // el chequeo NO es opcional
    return TABLA[op](a, b);
}
