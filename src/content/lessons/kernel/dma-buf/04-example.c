DEFINE_DMA_BUF_EXPORT_INFO(info);
info.ops   = &exp_ops;
info.size  = b->size;
info.flags = O_RDWR | O_CLOEXEC;
info.priv  = b;                     /* tu buffer, recuperable via dmabuf->priv */

struct dma_buf *dmabuf = dma_buf_export(&info);
if (IS_ERR(dmabuf))
	return PTR_ERR(dmabuf);

int fd = dma_buf_fd(dmabuf, O_CLOEXEC);   /* el fd que viaja a userspace */
