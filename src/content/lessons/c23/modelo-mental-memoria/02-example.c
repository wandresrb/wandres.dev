#include <stdio.h>
#include <stddef.h>

int main(void)
{
    int x = 0x01020304;
    unsigned char *b = (unsigned char *)&x;

    for (size_t i = 0; i < sizeof x; i++)
        printf("byte %zu = %02x\n", i, b[i]);
    // En x86-64 imprime 04 03 02 01: little-endian.
}
