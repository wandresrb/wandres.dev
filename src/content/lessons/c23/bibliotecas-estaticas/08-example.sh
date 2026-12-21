gcc main.o -Wl,--start-group -la -lb -Wl,--end-group -o prog
gcc main.o -la -lb -la -o prog          # el truco artesanal equivalente
