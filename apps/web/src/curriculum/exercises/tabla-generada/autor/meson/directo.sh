#!/bin/sh
set -e
c++ -std=c++23 -g -fsanitize=address,undefined gen/gen_tabla.cpp -o gen_tabla
./gen_tabla tabla.hpp tabla.cpp datos/base.txt datos/extra.txt
printf '#define TABLA_VERSION "2.4.1"\n#define TABLA_MAX 16\n' > config_tabla.h
c++ -std=c++23 -g -fsanitize=address,undefined -I. src/session.cpp tabla.cpp -o session
