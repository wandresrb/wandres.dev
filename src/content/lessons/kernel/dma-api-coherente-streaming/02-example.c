struct nic_ring {
	struct nic_desc *desc;      /* la CPU escribe descriptores aqui */
	dma_addr_t       desc_dma;  /* la direccion que lee el dispositivo */
	size_t           bytes;
};

static int ring_alloc(struct device *dev, struct nic_ring *r, unsigned int n)
{
	r->bytes = n * sizeof(struct nic_desc);
	r->desc  = dma_alloc_coherent(dev, r->bytes, &r->desc_dma, GFP_KERNEL);
	if (!r->desc)
		return -ENOMEM;
	return 0;
}

static void ring_free(struct device *dev, struct nic_ring *r)
{
	dma_free_coherent(dev, r->bytes, r->desc, r->desc_dma);
}
