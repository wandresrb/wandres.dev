/* La pantalla espera a que la GPU termine antes de leer el buffer */
struct dma_resv *resv = dmabuf->resv;
dma_resv_wait_timeout(resv, DMA_RESV_USAGE_READ, true,
                      msecs_to_jiffies(100));
