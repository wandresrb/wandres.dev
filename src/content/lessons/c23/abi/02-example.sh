gcc -std=c23 -S -O2 -masm=intel prog.c -o prog.s
# observa cómo los argumentos entran en rdi, rsi... y el retorno sale en rax
