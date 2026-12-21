gcc -std=c23 -O2 -fPIC -fvisibility=hidden -shared -o libfoo.so foo.c
readelf --dyn-syms libfoo.so     # solo deberia aparecer la API publica
objdump -d libfoo.so | grep '@plt'
