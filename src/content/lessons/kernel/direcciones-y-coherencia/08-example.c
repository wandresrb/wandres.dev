/* mapear una página cualquiera, aunque no esté en el mapa lineal del kernel */
dma_addr_t da = dma_map_page(dev, page, offset, len, DMA_FROM_DEVICE);
if (dma_mapping_error(dev, da))
	return -ENOMEM;
/* ...transferencia... */
dma_unmap_page(dev, da, len, DMA_FROM_DEVICE);
