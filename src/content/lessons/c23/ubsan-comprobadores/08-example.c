char buf[16];
int *p = (int *)(buf + 1);      /* direccion no multiplo de 4 */
*p = 42;                        /* UBSan: store of misaligned address */
