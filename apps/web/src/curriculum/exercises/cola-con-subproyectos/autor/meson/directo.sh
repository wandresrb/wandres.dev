#!/bin/sh
set -e
c++ -std=c++23 -g -fsanitize=address,undefined -DCOLAS_CAPACIDAD=8 -Isubprojects/colas-1.2/include -Isubprojects/registro/include \
  src/session.cpp subprojects/registro/src/real.cpp -o session
