/* x86-64: smp_mb drena el store buffer; las otras dos son solo compilador */
#define __smp_mb()   asm volatile("lock; addl $0,-4(%%rsp)" ::: "memory", "cc")
#define __smp_rmb()  barrier()
#define __smp_wmb()  barrier()
