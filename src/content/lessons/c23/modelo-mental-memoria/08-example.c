#include <stdio.h>

int main(void)
{
    unsigned char bytes[4] = { 0x00, 0x00, 0x80, 0x3f };

    unsigned int *como_entero = (unsigned int *)bytes;
    float        *como_float  = (float *)bytes;

    printf("%u\n", *como_entero);   // 1065353216
    printf("%f\n", *como_float);    // 1.000000
}
