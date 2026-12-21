size_t profundidad(size_t n) {
    char relleno[1024];             // 1 KiB de local: engorda el marco
    relleno[0] = (char)n;
    return n == 0 ? 0 : 1 + profundidad(n - 1);
}
