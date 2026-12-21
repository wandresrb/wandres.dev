#include <linux/scatterlist.h>
#include <linux/dma-mapping.h>

struct sg_table sgt;
struct scatterlist *sg;
int i, ret;

ret = sg_alloc_table(&sgt, nr_pages, GFP_KERNEL);
if (ret)
	return ret;

for_each_sgtable_sg(&sgt, sg, i)
	sg_set_page(sg, pages[i], PAGE_SIZE, 0);   /* lado CPU: pagina, longitud, offset */
