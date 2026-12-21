#include <malloc.h>
#include <stdio.h>

void informe(void) {
    struct mallinfo2 m = mallinfo2();
    printf("del sistema %zu, en uso %zu, libre en el monton %zu\n",
           m.arena, m.uordblks, m.fordblks);
}
