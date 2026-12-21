int x;                       /* sin inicializar */
int y = x + 1;               /* silencio: y queda sucio, nada mas */
int *p = malloc(sizeof *p);  /* el contenido tambien nace sucio */

if (y > 0)                   /* AQUI: use-of-uninitialized-value */
    hacer_algo();
