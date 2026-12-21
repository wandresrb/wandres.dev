// Reserva un espacio de direcciones amplio; las paginas se comprometen al usarse.
void *base = mmap(nullptr, 1ull << 34, PROT_READ | PROT_WRITE,
                  MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE, -1, 0);
