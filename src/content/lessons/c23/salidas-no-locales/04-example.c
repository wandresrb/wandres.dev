int contar(void)
{
    volatile int intentos = 0;   /* sin volatile: valor indeterminado tras el salto */
    int total = 0;               /* peligro: puede revertir a un valor antiguo */

    if (setjmp(env) != 0)
        intentos++;              /* fiable solo por ser volatile */

    total += trabajo();
    return intentos * 10 + total;
}
