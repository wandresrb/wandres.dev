resource_size_t base  = pci_resource_start(pdev, 0);  /* direccion fisica del BAR0 */
resource_size_t len   = pci_resource_len(pdev, 0);    /* tamano decodificado */
unsigned long   flags = pci_resource_flags(pdev, 0);

if (flags & IORESOURCE_MEM)
	dev_info(&pdev->dev, "BAR0 MMIO en %pa, %llu bytes\n",
		 &base, (unsigned long long)len);
else if (flags & IORESOURCE_IO)
	dev_info(&pdev->dev, "BAR0 es espacio de E/S\n");
