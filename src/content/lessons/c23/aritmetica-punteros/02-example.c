#include <stdio.h>

int main(void)
{
    int    nums[4] = { 10, 20, 30, 40 };
    int   *pi = nums;
    char  *pc = (char *)nums;

    printf("%p\n", (void *)(pi + 1));  // avanza 4 bytes
    printf("%p\n", (void *)(pc + 1));  // avanza 1 byte
}
