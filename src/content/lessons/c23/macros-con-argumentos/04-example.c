#define MAX(a, b) ((a) > (b) ? (a) : (b))

int i = 0, j = 5;
int m = MAX(i++, j);        /* i se modifica dos veces: UB */
int n = MAX(consulta(), 0); /* consulta se ejecuta dos veces */
