__attribute__((target("avx2,fma")))
float dot_v3(const float *a, const float *b, size_t n) { /* ... */ }

__attribute__((target("default")))
float dot_base(const float *a, const float *b, size_t n) { /* ... */ }

static float (*dot)(const float *, const float *, size_t);

static void seleccionar(void) {
    __builtin_cpu_init();
    dot = __builtin_cpu_supports("avx2") ? dot_v3 : dot_base;
}
