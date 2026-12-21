#include <linux/io.h>

void __iomem *ioremap(phys_addr_t phys, size_t size);   /* mapeo no cacheable */
void __iomem *ioremap_wc(phys_addr_t phys, size_t size); /* write-combining (framebuffers) */
void iounmap(void __iomem *addr);
