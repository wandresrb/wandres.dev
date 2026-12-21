gcc -std=c23 -E -P prog.c        # sin marcadores de línea: solo el código
gcc -std=c23 -dM -E prog.c       # solo las macros predefinidas del compilador
gcc -std=c23 -E -fdirectives-only prog.c   # expande includes, no macros
