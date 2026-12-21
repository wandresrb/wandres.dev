#include <limits.h>
#include <stdio.h>

int leer(const char *quien) { puts(quien); return 0; }

int main(void) {
    /* 1. INDEFINIDO: desbordamiento en aritmetica con signo.
          La norma no impone ningun requisito sobre el resultado
          ni sobre el resto del programa. */
    int a = INT_MAX;
    int b = a + 1;

    /* 2. NO ESPECIFICADO: orden de evaluacion de los argumentos.
          Solo hay dos ordenes posibles, ambos legales, y el
          compilador puede elegir uno distinto en cada llamada. */
    int c = leer("izquierda") + leer("derecha");

    /* 3. DEFINIDO POR LA IMPLEMENTACION: si char tiene signo,
          y cuantos bits ocupa un int. Documentado por cada
          compilador y estable dentro de esa plataforma. */
    printf("%zu %d\n", sizeof(int), (int)(char)-1);
    return b + c;
}
