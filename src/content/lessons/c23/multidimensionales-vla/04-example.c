int m[3][4];

/* m decae a int (*)[4], no a int** */
int (*fila)[4] = m;

/* m[i][j] se desdobla asi: */
m[i][j] == *(*(m + i) + j);

/* m + i avanza i filas, es decir i * 4 * sizeof(int) bytes */
/* *(m + i) es una fila, que decae a int*, y +j avanza j enteros */
