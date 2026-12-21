#define REGISTRA(m) fputs(m, log); fflush(log);

if (fallo)
    REGISTRA("error");   /* fflush queda FUERA del if: se ejecuta siempre */
else
    sigue();             /* y ademas el else no compila */
