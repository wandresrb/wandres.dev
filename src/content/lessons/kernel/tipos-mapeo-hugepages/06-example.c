/* THP: pide al kernel que use paginas grandes en esta region si puede */
void *p = mmap(NULL, len, PROT_READ | PROT_WRITE,
               MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
madvise(p, len, MADV_HUGEPAGE);
