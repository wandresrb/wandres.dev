/* la norma describe estas funcionalidades, pero no obliga a
   proveerlas: hay que preguntar antes de depender de ellas */
#ifdef __STDC_IEC_60559_BFP__
    /* coma flotante binaria conforme a IEC 60559 */
#endif

#ifndef __STDC_NO_ATOMICS__
#  include <stdatomic.h>
#endif

#ifndef __STDC_NO_THREADS__
#  include <threads.h>
#endif
