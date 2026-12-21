static void midev_remove(struct pci_dev *pdev)
{
	struct midev *dev = pci_get_drvdata(pdev);

	pci_iounmap(pdev, dev->regs);
	kfree(dev);
	pci_release_regions(pdev);
	pci_disable_device(pdev);
}
