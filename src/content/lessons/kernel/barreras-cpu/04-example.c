#define __smp_mb()   dmb(ish)     /* inner shareable, total */
#define __smp_rmb()  dmb(ishld)   /* solo carga-carga */
#define __smp_wmb()  dmb(ishst)   /* solo escritura-escritura */
