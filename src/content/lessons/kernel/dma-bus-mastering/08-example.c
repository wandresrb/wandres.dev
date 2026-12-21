dma_addr_t h = dma_map_single(&pdev->dev, buf, len, DMA_TO_DEVICE);
if (dma_mapping_error(&pdev->dev, h))
	return -ENOMEM;

dev->ring[i].addr = cpu_to_le64(h);      /* direccion de bus, no puntero del kernel */
dev->ring[i].len  = cpu_to_le32(len);
dma_wmb();                               /* descriptor visible antes del timbre */
iowrite32(i + 1, dev->regs + REG_TAIL);  /* doorbell: el dispositivo empieza a leer */
