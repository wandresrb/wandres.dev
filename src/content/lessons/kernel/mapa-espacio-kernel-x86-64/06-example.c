/* arch/x86/include/asm/page.h  (esencia) */
#define __va(x)  ((void *)((unsigned long)(x) + PAGE_OFFSET))
#define __pa(x)  __phys_addr((unsigned long)(x))   /* resta PAGE_OFFSET */
