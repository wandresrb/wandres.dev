/* En probe: reservar un buffer coherente que el dispositivo llenara por DMA */
dev->vaddr = dma_alloc_coherent(&pdev->dev, dev->size,
                                &dev->dma_handle, GFP_KERNEL);
/* dev->vaddr : direccion virtual del kernel
   dev->dma_handle : direccion que el motor DMA del dispositivo entiende */

static int mydev_mmap(struct file *filp, struct vm_area_struct *vma)
{
	struct mydev *dev = filp->private_data;
	unsigned long size = vma->vm_end - vma->vm_start;

	if (size > dev->size)
		return -EINVAL;

	vm_flags_set(vma, VM_DONTEXPAND | VM_DONTDUMP);

	/* Mapea el MISMO buffer DMA al usuario, con los atributos de cache
	   correctos para la plataforma. Sin copia: el proceso ve lo que el
	   hardware escribe. */
	return dma_mmap_coherent(&dev->pdev->dev, vma, dev->vaddr,
	                         dev->dma_handle, size);
}
