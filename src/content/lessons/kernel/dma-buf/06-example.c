struct dma_buf *dmabuf = dma_buf_get(fd);        /* fd -> struct dma_buf */
struct dma_buf_attachment *att = dma_buf_attach(dmabuf, importer_dev);

/* Mapea para MI dispositivo: obtengo direcciones DMA que mi motor entiende */
struct sg_table *sgt =
	dma_buf_map_attachment_unlocked(att, DMA_FROM_DEVICE);

program_dma_engine(importer_dev, sgt->sgl);      /* mi hardware lee de ahi */

/* al terminar, en orden inverso */
dma_buf_unmap_attachment_unlocked(att, sgt, DMA_FROM_DEVICE);
dma_buf_detach(dmabuf, att);
dma_buf_put(dmabuf);
