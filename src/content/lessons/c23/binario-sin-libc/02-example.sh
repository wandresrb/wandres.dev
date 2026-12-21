gcc -std=c23 hola.c -o hola -v 2>&1 | grep -o 'crt[^ ]*\.o'
# crt1.o  crti.o  crtbegin.o  crtend.o  crtn.o
