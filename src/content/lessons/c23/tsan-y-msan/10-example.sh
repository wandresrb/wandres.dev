clang -std=c23 -O1 -g -fsanitize=memory -fsanitize-memory-track-origins=2 \
      -fno-omit-frame-pointer prog.c -o prog
