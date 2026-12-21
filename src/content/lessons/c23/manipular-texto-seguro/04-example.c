strncat(d, origen, sizeof d - strlen(d) - 1);
/* si strlen(d) ya vale sizeof d, la resta se desborda como size_t */
