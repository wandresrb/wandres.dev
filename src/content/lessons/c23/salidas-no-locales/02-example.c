#include <setjmp.h>

static jmp_buf punto_de_rescate;

static void nivel_profundo(int mal)
{
    if (mal)
        longjmp(punto_de_rescate, 42);   /* abandona todos los marcos */
    /* nunca se llega aquí si saltamos */
}

int ejecutar(void)
{
    int codigo = setjmp(punto_de_rescate);
    if (codigo != 0) {
        /* segunda "vuelta": llegamos aquí desde longjmp */
        return -codigo;
    }
    nivel_intermedio();      /* que a su vez llama a nivel_profundo */
    return 0;
}
