static int midev_dma_init(struct pci_dev *pdev, struct midev *dev)
{
	pci_set_master(pdev);

	/* anillo compartido CPU-dispositivo: memoria coherente (nivel 27.2) */
	dev->ring = dma_alloc_coherent(&pdev->dev, RING_BYTES,
				       &dev->ring_dma, GFP_KERNEL);
	if (!dev->ring)
		return -ENOMEM;

	/* programar la direccion de BUS del anillo en el dispositivo, por MMIO */
	iowrite32(lower_32_bits(dev->ring_dma), dev->regs + REG_RING_LO);
	iowrite32(upper_32_bits(dev->ring_dma), dev->regs + REG_RING_HI);
	return 0;
}
