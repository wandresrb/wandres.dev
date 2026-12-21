int *p = malloc(sizeof *p);
free(p);
// free(p);   // doble liberacion: corrompe las listas del asignador
