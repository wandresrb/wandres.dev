#include <linux/bitops.h>

#define FLAG_ACTIVO   0
#define FLAG_OCUPADO  1

static unsigned long estado;

set_bit(FLAG_ACTIVO, &estado);      /* pone el bit 0, atomico */
clear_bit(FLAG_ACTIVO, &estado);    /* lo quita, atomico */
if (test_bit(FLAG_ACTIVO, &estado)) {
	/* consulta el bit (solo lectura) */
}
