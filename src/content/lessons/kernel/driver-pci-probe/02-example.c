#include <linux/module.h>
#include <linux/pci.h>

#define DRV_NAME "midev"

static const struct pci_device_id midev_ids[] = {
	{ PCI_DEVICE(0x1af4, 0x1041) },                 /* virtio-net moderno */
	{ PCI_DEVICE(PCI_VENDOR_ID_INTEL, 0x10d3) },    /* e1000e 82574L */
	{ 0, }                                          /* centinela: fin de tabla */
};
MODULE_DEVICE_TABLE(pci, midev_ids);
