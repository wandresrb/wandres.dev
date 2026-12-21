#define MIDEV_NVEC 4

static int midev_setup_irqs(struct pci_dev *pdev, struct midev *dev)
{
	unsigned long flags;
	int nvec, i, ret;

	/* pide de 1 a NVEC; prefiere MSI-X, luego MSI, luego INTx */
	nvec = pci_alloc_irq_vectors(pdev, 1, MIDEV_NVEC,
				     PCI_IRQ_MSIX | PCI_IRQ_MSI | PCI_IRQ_INTX);
	if (nvec < 0)
		return nvec;

	/* solo INTx comparte la linea: entonces hace falta IRQF_SHARED */
	flags = (pdev->msix_enabled || pdev->msi_enabled) ? 0 : IRQF_SHARED;

	for (i = 0; i < nvec; i++) {
		int irq = pci_irq_vector(pdev, i);

		ret = request_irq(irq, midev_isr, flags, DRV_NAME, dev);
		if (ret) {
			while (--i >= 0)
				free_irq(pci_irq_vector(pdev, i), dev);
			pci_free_irq_vectors(pdev);
			return ret;
		}
	}
	dev->nvec = nvec;
	return 0;
}

static void midev_teardown_irqs(struct pci_dev *pdev, struct midev *dev)
{
	int i;

	for (i = 0; i < dev->nvec; i++)
		free_irq(pci_irq_vector(pdev, i), dev);
	pci_free_irq_vectors(pdev);
}
