int msix = pci_find_capability(pdev, PCI_CAP_ID_MSIX);
if (msix)
	dev_info(&pdev->dev, "soporta MSI-X, capacidad en offset 0x%x\n", msix);

/* capacidad extendida de PCIe: reporte avanzado de errores */
int aer = pci_find_ext_capability(pdev, PCI_EXT_CAP_ID_ERR);
