/* munmap: quita las PTE del rango y parte o borra VMAs (mm/vma.c) */
int do_vmi_munmap(struct vma_iterator *vmi, struct mm_struct *mm,
                  unsigned long start, size_t len,
                  struct list_head *uf, bool unlock);
