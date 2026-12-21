#if defined(__clang__)
#  define SIN_IDIOMA __attribute__((no_builtin("memset")))
#else
#  define SIN_IDIOMA __attribute__((optimize("no-tree-loop-distribute-patterns")))
#endif

SIN_IDIOMA void *memset(void *s, int c, size_t n) { /* ... */ }
