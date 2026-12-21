#if defined(__SANITIZE_ADDRESS__) || \
    (defined(__has_feature) && __has_feature(address_sanitizer))
#  include <sanitizer/asan_interface.h>
#  define ARENA_ENVENENAR(p, n)   ASAN_POISON_MEMORY_REGION((p), (n))
#  define ARENA_DESENVENENAR(p, n) ASAN_UNPOISON_MEMORY_REGION((p), (n))
#else
#  define ARENA_ENVENENAR(p, n)    ((void)0)
#  define ARENA_DESENVENENAR(p, n) ((void)0)
#endif
