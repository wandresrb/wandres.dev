/* PCI: el dispositivo lleva su identidad en el espacio de configuracion */
static const struct pci_device_id igc_ids[] = {
	{ PCI_VDEVICE(INTEL, 0x15f2) },   /* el kernel casa por vendor/device id */
	{ 0, }
};
MODULE_DEVICE_TABLE(pci, igc_ids);
