#if __STDC_HOSTED__ == 1
#  include <stdio.h>
#  define LOG(msg) fputs(msg, stderr)
#else
   /* no hay printf, ni malloc, ni exit: solo lo que tu escribas */
#  define LOG(msg) uart_puts(msg)
#endif
