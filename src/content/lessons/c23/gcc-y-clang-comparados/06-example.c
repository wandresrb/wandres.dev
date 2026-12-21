#if __STDC_VERSION__ < 202311L
#  error "Este proyecto exige C23: compila con -std=c23"
#endif

#if defined(__has_embed)
#  define TENGO_EMBED 1
#endif
