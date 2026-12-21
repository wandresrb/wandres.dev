dma_addr_t h = dma_map_single(dev, skb->data, skb->len, DMA_TO_DEVICE);
if (dma_mapping_error(dev, h))          /* comprobar SIEMPRE el resultado */
	return -ENOMEM;

arrancar_dma(nic, h, skb->len);         /* a partir de aqui el buffer es del dispositivo */
/* ...la CPU NO debe tocar skb->data mientras esté mapeado... */

/* en la interrupcion de fin de transmision: */
dma_unmap_single(dev, h, skb->len, DMA_TO_DEVICE);
dev_kfree_skb(skb);
