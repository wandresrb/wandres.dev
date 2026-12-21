char *p = malloc(64);
free(p);
strcpy(p, entrada);   // USE-AFTER-FREE: p ya no es tuyo
free(p);              // DOUBLE-FREE: liberar lo ya liberado
