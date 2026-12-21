r->desc[i].addr = cpu_to_le64(pkt_dma);
r->desc[i].len  = cpu_to_le32(pkt_len);
dma_wmb();                              /* los descriptores, visibles antes del timbre */
writel(i + 1, nic->regs + REG_TAIL);    /* doorbell: el dispositivo empieza a leer */
