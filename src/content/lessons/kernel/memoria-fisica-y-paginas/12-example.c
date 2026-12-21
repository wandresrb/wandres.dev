/* SPARSEMEM_VMEMMAP */
#define __pfn_to_page(pfn)	(vmemmap + (pfn))
#define __page_to_pfn(pg)	((unsigned long)((pg) - vmemmap))
