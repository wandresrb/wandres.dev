/* declarar 64 bits, con reserva a 32 si la plataforma no da mas */
ret = dma_set_mask_and_coherent(dev, DMA_BIT_MASK(64));
if (ret) {
	ret = dma_set_mask_and_coherent(dev, DMA_BIT_MASK(32));
	if (ret) {
		dev_err(dev, "sin DMA de 32 bits utilizable\n");
		return ret;
	}
	dev_info(dev, "limitado a DMA de 32 bits\n");
}
