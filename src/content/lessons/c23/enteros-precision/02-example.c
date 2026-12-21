#include <limits.h>
#include <stdint.h>
#include <stdio.h>

int main(void) {
    printf("CHAR_BIT = %d\n", CHAR_BIT);              // 8 en todo lo que usarás
    printf("int   %zu B, max %d\n",  sizeof(int),  INT_MAX);
    printf("long  %zu B, max %ld\n", sizeof(long), LONG_MAX);
    printf("void* %zu B\n", sizeof(void *));
}
