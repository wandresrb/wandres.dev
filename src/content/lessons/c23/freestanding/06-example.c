// -nostdlib: sin arranque de la libc; el kernel salta a _start
void _start(void) {
    // aquí no hay printf ni exit: solo syscalls directas
    const char msg[] = "hola sin libc\n";
    // write(1, msg, 14) y exit(0) mediante ensamblador de syscall
    __asm__ volatile ("syscall" :: "a"(1), "D"(1), "S"(msg), "d"(14));
    __asm__ volatile ("syscall" :: "a"(60), "D"(0));  // exit
    __builtin_unreachable();
}
