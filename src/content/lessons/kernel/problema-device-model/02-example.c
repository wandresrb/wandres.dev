/* Antes: cada subsistema con su estructura y sus listas propias.
   Ningun tipo comun, ninguna relacion padre-hijo explicita. */
struct pci_dev     *pdev;   /* el mundo PCI, con su tabla de IDs        */
struct usb_device  *udev;   /* el mundo USB, incompatible con el anterior */
struct scsi_device *sdev;   /* el mundo SCSI, otra isla mas             */

/* pregunta imposible de responder de forma generica:
   dado un puntero cualquiera, quien es su dispositivo padre? */
