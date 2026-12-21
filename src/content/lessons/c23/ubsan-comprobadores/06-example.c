#include <stdckdint.h>
#include <stdio.h>

int main(void) {
    int a = 2000000000, b = 2000000000, r;

    if (ckd_add(&r, a, b))               /* devuelve true si desbordo */
        return fputs("desbordamiento detectado\n", stderr), 1;

    printf("%d\n", r);
    return 0;
}
