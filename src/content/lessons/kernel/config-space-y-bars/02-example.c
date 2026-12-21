u16 vendor, cmd, status;
u8  htype;

pci_read_config_word(pdev, PCI_VENDOR_ID, &vendor);   /* desplazamiento 0x00 */
pci_read_config_word(pdev, PCI_COMMAND,   &cmd);      /* 0x04 */
pci_read_config_word(pdev, PCI_STATUS,    &status);   /* 0x06 */
pci_read_config_byte(pdev, PCI_HEADER_TYPE, &htype);  /* 0x0e */
