/* include/asm-generic/memory_model.h — FLATMEM */
#define __pfn_to_page(pfn)	(mem_map + ((pfn) - ARCH_PFN_OFFSET))
#define __page_to_pfn(pg)	((unsigned long)((pg) - mem_map) + ARCH_PFN_OFFSET)
