void *va = kmalloc(len, GFP_KERNEL);   /* direccion VIRTUAL del kernel */
writel(virt_to_phys(va), d->regs + REG_DMA_ADDR_LO);  /* MAL: ni virtual ni fisica sirven */
