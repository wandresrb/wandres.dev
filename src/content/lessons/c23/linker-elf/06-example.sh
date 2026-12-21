gcc -std=c23 -O2 -flto -c a.c -o a.o
gcc -std=c23 -O2 -flto -c b.c -o b.o
gcc -flto a.o b.o -o prog      # optimiza a través de las fronteras de módulo
