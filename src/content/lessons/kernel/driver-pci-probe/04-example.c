static struct pci_driver midev_driver = {
	.name     = DRV_NAME,
	.id_table = midev_ids,
	.probe    = midev_probe,
	.remove   = midev_remove,
};
module_pci_driver(midev_driver);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("Driver PCI minimo de ejemplo");
