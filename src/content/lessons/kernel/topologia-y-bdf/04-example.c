u8 bus  = pdev->bus->number;
u8 slot = PCI_SLOT(pdev->devfn);   /* (devfn >> 3) & 0x1f */
u8 func = PCI_FUNC(pdev->devfn);   /* devfn & 0x07        */
int dom = pci_domain_nr(pdev->bus);
/* pci_name(pdev) formatea justo esto: p. ej. 0000:03:00.0 */
