typedef int (*BinOp)(int, int);          // el clasico
typedef int  BinOpFn(int, int);          // alias del TIPO funcion, no del puntero

BinOp    op  = NULL;                     // variable de puntero
BinOpFn *op2 = NULL;                     // equivalente, mas explicito
