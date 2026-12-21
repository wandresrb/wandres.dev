unsigned int u = 1;
int s = -1;
if (s < u) printf("menor\n");   // ¡NO se imprime!
// -1 se convierte a un unsigned enorme; -1 > 1 en ese mundo
