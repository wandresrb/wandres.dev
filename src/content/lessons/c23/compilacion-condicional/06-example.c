#if defined(__clang__)
    #define FORZAR_INLINE __attribute__((always_inline)) inline
#elif defined(__GNUC__)
    #define FORZAR_INLINE __attribute__((always_inline)) inline
#elif defined(_MSC_VER)
    #define FORZAR_INLINE __forceinline
#else
    #define FORZAR_INLINE inline
#endif

#if __has_include(<threads.h>)
    #include <threads.h>
    #define TIENE_HILOS_C11 1
#endif
