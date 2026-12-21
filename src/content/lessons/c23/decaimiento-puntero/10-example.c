/* Un idioma util solo donde el array sigue siendo array */
#define ELEMENTOS(a) (sizeof (a) / sizeof (a)[0])

int v[10];
ELEMENTOS(v);      /* 10: correcto, v es un array en este ambito */

void f(int *p) {
    ELEMENTOS(p);  /* BASURA: sizeof(int*) / sizeof(int) */
}
