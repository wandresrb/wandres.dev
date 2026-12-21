# 1. Ninguna cabecera publica incluye nada privado
grep -rn 'include "' include/ && echo 'FALLO: inclusion privada en una cabecera publica'

# 2. Cada cabecera publica compila sola
for h in include/dios/*.h; do
  echo "#include \"$h\"" > /tmp/solo.c
  gcc -std=c23 -Iinclude -fsyntax-only /tmp/solo.c || echo "FALLO: $h no es autocontenida"
done

# 3. La superficie exportada es la que dices exportar
nm -D --defined-only build/libdios.so | grep ' T ' | sort

# 4. El grafo real de inclusiones, para compararlo con el que creias tener
gcc -std=c23 -Iinclude -Isrc -H -fsyntax-only src/buffer.c 2>&1 | head -40
