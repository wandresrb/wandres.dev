#include <threads.h>

int trabajo(void *arg) {
    int id = *(int *)arg;
    printf("hilo %d\n", id);
    return 0;
}

int main(void) {
    thrd_t h1, h2;
    int a = 1, b = 2;
    thrd_create(&h1, trabajo, &a);
    thrd_create(&h2, trabajo, &b);
    thrd_join(h1, nullptr);   // esperar a que terminen
    thrd_join(h2, nullptr);
}
