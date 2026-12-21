int         *p;
int        **pp = &p;
// const int **cpp = pp;    // error, y con razon

const int fijo = 5;
// Si la linea anterior se permitiera, esto seria legal:
//   *cpp = &fijo;          // pone en p la direccion de un const
//   *p   = 99;             // y escribe en un objeto constante
