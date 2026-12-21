gcc -std=c23 -H -fsyntax-only consumidor.c   # arbol completo de inclusiones
echo '#include "buffer.h"' > /tmp/solo.c && gcc -std=c23 -fsyntax-only /tmp/solo.c
gcc -std=c23 -MMD -MP -c buffer.c            # dependencias para el sistema de compilacion
