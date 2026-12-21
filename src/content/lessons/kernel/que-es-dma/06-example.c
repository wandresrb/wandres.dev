/* habilitar al dispositivo PCI para que inicie transacciones de memoria */
pci_set_master(pdev);   /* activa el bit Bus Master en el registro de comando PCI */
