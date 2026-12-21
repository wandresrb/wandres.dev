clang -std=c23 -fsanitize=fuzzer,address parser_fuzz.c -o fuzzer
./fuzzer          # genera entradas sin parar hasta encontrar un crash
