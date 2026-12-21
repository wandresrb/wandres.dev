#include <errno.h>
#include <stdio.h>

int main(void) {
    printf("%p\n", (void *)&errno);   // legal: la macro produce un lvalue
}
