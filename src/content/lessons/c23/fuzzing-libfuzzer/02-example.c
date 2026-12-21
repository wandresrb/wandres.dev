#include <stdint.h>
#include <stddef.h>
#include "parser.h"

int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    struct doc *d = doc_parsear(data, size);
    if (d) doc_liberar(d);
    return 0;                 /* cualquier valor distinto de 0 esta reservado */
}
