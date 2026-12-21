#include <unistd.h>
#include "parser.h"

__AFL_FUZZ_INIT();

int main(void) {
    biblioteca_init();               /* trabajo caro, una sola vez */
    __AFL_INIT();                    /* el fork server arranca aqui */

    unsigned char *buf = __AFL_FUZZ_TESTCASE_BUF;

    while (__AFL_LOOP(100000)) {
        int len = __AFL_FUZZ_TESTCASE_LEN;
        struct doc *d = doc_parsear(buf, len);
        if (d) doc_liberar(d);
    }
    return 0;
}
