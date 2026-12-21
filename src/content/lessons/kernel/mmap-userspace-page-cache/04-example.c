/* do_mmap traduce los flags de usuario a flags de VMA (mm/mmap.c) */
vm_flags |= calc_vm_prot_bits(prot, pkey) |    /* PROT_* -> VM_READ/WRITE/EXEC */
            calc_vm_flag_bits(file, flags) |    /* MAP_* -> VM_SHARED, etc. */
            mm->def_flags | VM_MAYREAD | VM_MAYWRITE | VM_MAYEXEC;
