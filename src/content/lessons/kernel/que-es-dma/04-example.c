/* DMA: la CPU solo arranca; el dispositivo hace el resto y avisa al terminar */
static void arrancar_dma(struct mi_dev *d, dma_addr_t dst, size_t len)
{
	writel(lower_32_bits(dst), d->regs + REG_DMA_ADDR_LO);
	writel(upper_32_bits(dst), d->regs + REG_DMA_ADDR_HI);
	writel(len,                d->regs + REG_DMA_LEN);
	writel(DMA_GO,             d->regs + REG_DMA_CTRL);  /* y la CPU queda libre */
}
