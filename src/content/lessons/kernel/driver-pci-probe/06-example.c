struct midev {
	void __iomem *regs;
};

static int midev_probe(struct pci_dev *pdev, const struct pci_device_id *id)
{
	struct midev *dev;
	int ret;

	ret = pci_enable_device(pdev);        /* despierta y activa decodificacion */
	if (ret)
		return ret;

	ret = pci_request_regions(pdev, DRV_NAME);  /* reclama los BARs en el arbol de recursos */
	if (ret)
		goto disable;

	dev = kzalloc(sizeof(*dev), GFP_KERNEL);
	if (!dev) {
		ret = -ENOMEM;
		goto release;
	}

	dev->regs = pci_iomap(pdev, 0, 0);    /* BAR 0, longitud completa -> void __iomem * */
	if (!dev->regs) {
		ret = -ENOMEM;
		goto free;
	}

	pci_set_drvdata(pdev, dev);           /* recuperable luego con pci_get_drvdata */
	dev_info(&pdev->dev, "listo, BAR0 en %pR\n", &pdev->resource[0]);
	return 0;

free:
	kfree(dev);
release:
	pci_release_regions(pdev);
disable:
	pci_disable_device(pdev);
	return ret;
}
