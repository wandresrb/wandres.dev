/* en el manejador de la interrupcion de fin de transferencia */
dma_sync_single_for_cpu(&pdev->dev, h, len, DMA_FROM_DEVICE);
consumir(buf);                                          /* la CPU ya ve datos frescos */
dma_unmap_single(&pdev->dev, h, len, DMA_FROM_DEVICE);  /* cierra el prestamo */
