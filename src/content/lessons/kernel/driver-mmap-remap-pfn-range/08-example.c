int fd = open("/dev/mydev", O_RDWR);
uint32_t *regs = mmap(NULL, 4096, PROT_READ | PROT_WRITE,
                      MAP_SHARED, fd, 0);
regs[0] = 0xdeadbeef;    /* escribe directo en el hardware o buffer del driver */
