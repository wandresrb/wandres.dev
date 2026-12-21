#include <linux/dma-buf.h>

static struct sg_table *exp_map(struct dma_buf_attachment *att,
                                enum dma_data_direction dir)
{
	struct my_buf *b = att->dmabuf->priv;
	/* Mapea las paginas de 'b' para el dispositivo importador (att->dev)
	   y devuelve su tabla scatter-gather con direcciones DMA validas. */
	return my_build_sgt(b, att->dev, dir);
}

static void exp_unmap(struct dma_buf_attachment *att,
                      struct sg_table *sgt, enum dma_data_direction dir)
{
	dma_unmap_sgtable(att->dev, sgt, dir, 0);
	sg_free_table(sgt);
	kfree(sgt);
}

static const struct dma_buf_ops exp_ops = {
	.map_dma_buf   = exp_map,
	.unmap_dma_buf = exp_unmap,
	.release       = exp_release,   /* liberar el buffer cuando nadie lo usa */
	.mmap          = exp_mmap,       /* opcional: exponerlo tambien a userspace */
};
