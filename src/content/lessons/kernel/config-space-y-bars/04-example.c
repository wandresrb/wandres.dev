u32 orig, probe;

pci_read_config_dword(pdev, PCI_BASE_ADDRESS_0, &orig);
pci_write_config_dword(pdev, PCI_BASE_ADDRESS_0, 0xffffffff);
pci_read_config_dword(pdev, PCI_BASE_ADDRESS_0, &probe);
pci_write_config_dword(pdev, PCI_BASE_ADDRESS_0, orig);   /* restaurar SIEMPRE */

probe &= PCI_BASE_ADDRESS_MEM_MASK;   /* descartar los 4 bits bajos de tipo */
pr_info("tamano del BAR0 = %u bytes\n", ~probe + 1);  /* complemento a dos */
