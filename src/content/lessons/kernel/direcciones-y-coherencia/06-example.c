/* buffer mapeado de forma persistente; alternar la propiedad CPU <-> dispositivo */
dma_sync_single_for_cpu(dev, da, len, DMA_FROM_DEVICE);   /* invalida caché: ya puedo leer */
consumir(va);                                             /* la CPU es dueña ahora */
dma_sync_single_for_device(dev, da, len, DMA_FROM_DEVICE);/* devuelve el buffer al dispositivo */
