#include <stdio.h>

int main(void) {
    printf("%.20f\n", 0.1);        // 0.10000000000000000555...
    printf("%d\n", 0.1 + 0.2 == 0.3);   // 0: son valores distintos
    printf("%a\n", 0.1);           // 0x1.999999999999ap-4, la verdad en hexadecimal
}
