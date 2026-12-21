void      *va = kmalloc(len, GFP_KERNEL);   /* virtual del kernel */
phys_addr_t pa = virt_to_phys(va);          /* fisica: la ve el controlador de memoria */
dma_addr_t  da = dma_map_single(dev, va, len, DMA_TO_DEVICE);  /* de bus: la ve el dispositivo */
