void *addr = mmap(NULL, length,
                  PROT_READ | PROT_WRITE,       /* -> vm_page_prot / VM_* */
                  MAP_PRIVATE | MAP_ANONYMOUS,  /* privado, sin fichero */
                  -1, 0);
