#!/bin/sh
set -e
mkdir -p build/meson-info
cat > build/meson-info/intro-installed.json <<'FIN'
{
  "/x/build/libsaludo.a": "/opt/wandres/lib/libsaludo.a",
  "/x/build/saluda": "/opt/wandres/bin/saluda",
  "/x/include/saludo.hpp": "/opt/wandres/include/saludo/saludo.hpp",
  "/x/datos/saludos.txt": "/opt/wandres/share/saludo/saludos.txt",
  "/x/datos/temas": "/opt/wandres/share/saludo/temas",
  "/x/build/meson-private/saludo.pc": "/opt/wandres/lib/pkgconfig/saludo.pc"
}
FIN
c++ -std=c++23 -g -fsanitize=address,undefined -Iinclude -Isrc src/session.cpp src/saludo.cpp -o build/session
