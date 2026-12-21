#include <linux/pci.h>

static void volcar_topologia(void)
{
	struct pci_dev *pdev = NULL;

	for_each_pci_dev(pdev) {
		pr_info("%s: [%04x:%04x] clase %06x rev %02x en bus %02x\n",
			pci_name(pdev),            /* dominio:bus:slot.func */
			pdev->vendor, pdev->device,
			pdev->class,               /* base, subclase, prog-if */
			pdev->revision,
			pdev->bus->number);
	}
}
