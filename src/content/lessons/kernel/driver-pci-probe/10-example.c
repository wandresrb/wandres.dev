static int midev_probe(struct pci_dev *pdev, const struct pci_device_id *id)
{
	struct midev *dev;

	if (pcim_enable_device(pdev))          /* disable automatico al desligar */
		return -ENODEV;

	dev = devm_kzalloc(&pdev->dev, sizeof(*dev), GFP_KERNEL);
	if (!dev)
		return -ENOMEM;

	dev->regs = pcim_iomap_region(pdev, 0, DRV_NAME);  /* request + iomap gestionados */
	if (IS_ERR(dev->regs))
		return PTR_ERR(dev->regs);

	pci_set_drvdata(pdev, dev);
	return 0;    /* sin .remove para estos recursos: el nucleo los libera */
}
