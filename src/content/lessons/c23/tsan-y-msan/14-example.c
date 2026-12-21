#include <sanitizer/tsan_interface.h>

/* le enseñas a TSan que aqui hay una relacion happens-before real */
__tsan_release(&mi_bandera);          /* en el hilo que publica */
__tsan_acquire(&mi_bandera);          /* en el hilo que consume */
