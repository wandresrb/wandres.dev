/* include/linux/compiler.h */
#define barrier() __asm__ __volatile__("" ::: "memory")
