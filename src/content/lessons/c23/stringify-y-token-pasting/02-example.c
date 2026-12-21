#define IMPRIME_EXPR(e)  printf("%s = %d\n", #e, (e))

int a = 3, b = 4;
IMPRIME_EXPR(a * b + 1);   /* imprime: a * b + 1 = 13 */
