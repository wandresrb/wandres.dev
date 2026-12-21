gcc -std=c23 -H -c src/main.c -o /dev/null 2>&1 | head -30
gcc -std=c23 -MJ build/main.json -c src/main.c -o build/main.o
