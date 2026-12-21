==2891==WARNING: MemorySanitizer: use-of-uninitialized-value
    #0 0x4a1b2c in decidir prog.c:41:9
    #1 0x4a1e40 in main prog.c:58:5
  Uninitialized value was created by a heap allocation
    #0 0x49c0f1 in malloc
    #1 0x4a1a03 in cargar_config prog.c:22:18
