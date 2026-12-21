gcc -g -O0 fuga.c -o fuga
valgrind --leak-check=full --show-leak-kinds=all \
         --track-origins=yes --error-exitcode=1 ./fuga
