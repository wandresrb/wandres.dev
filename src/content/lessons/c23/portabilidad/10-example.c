#if defined(__has_include)
#  if __has_include(<sys/random.h>)
#    include <sys/random.h>
#    define TENGO_GETRANDOM 1
#  endif
#endif
