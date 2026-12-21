// escribir a la salida estándar, sin la libc: solo la syscall write
long sys_write(int fd, const void *buf, unsigned long n) {
    long r;
    __asm__ volatile ("syscall" : "=a"(r)
        : "a"(1), "D"(fd), "S"(buf), "d"(n) : "rcx", "r11", "memory");
    return r;
}

size_t mi_strlen(const char *s) {          // tu strlen
    const char *p = s;
    while (*p) p++;
    return (size_t)(p - s);
}

int mi_puts(const char *s) {                // tu puts, sobre tu strlen y sys_write
    sys_write(1, s, mi_strlen(s));
    sys_write(1, "\n", 1);
    return 0;
}
