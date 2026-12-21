/* pseudocodigo de la instrumentacion, simplificado */
unsigned char s = *sombra_de(addr);
if (s != 0 && ((addr & 7) + tam_acceso) > s)
    __asan_report_error(addr, tam_acceso, es_escritura);
*(int *)addr = valor;            /* el acceso original, intacto */
