#define REGISTRA(m)          \
    do {                     \
        fputs((m), log);     \
        fflush(log);         \
    } while (0)
