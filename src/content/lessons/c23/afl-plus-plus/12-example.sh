# 1. reproducir fuera del fuzzer
./fuzz_parser < salida/principal/crashes/id:000000*

# 2. reducir la entrada al minimo que conserva el crash
afl-tmin -i salida/principal/crashes/id:000000* -o minimo.bin -- ./fuzz_parser

# 3. explorar variantes del mismo crash para juzgar su explotabilidad
afl-fuzz -C -i salida/principal/crashes/ -o exploracion/ -- ./fuzz_parser
