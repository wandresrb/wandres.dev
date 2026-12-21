ret = dma_map_sgtable(dev, &sgt, DMA_TO_DEVICE, 0);
if (ret)
	goto free_table;

/* recorrer los SEGMENTOS DMA: pueden ser menos que las paginas de entrada */
for_each_sgtable_dma_sg(&sgt, sg, i) {
	dma_addr_t seg = sg_dma_address(sg);
	unsigned int  n = sg_dma_len(sg);
	programar_descriptor(dev, seg, n);   /* un descriptor de hardware por segmento */
}
