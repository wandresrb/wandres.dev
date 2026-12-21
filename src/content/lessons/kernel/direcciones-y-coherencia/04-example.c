if (dma_mapping_error(dev, da))   /* con rebote o IOMMU, mapear puede fallar */
	return -ENOMEM;
