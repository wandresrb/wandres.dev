gcc -std=c23 -O2 -fvisibility=hidden -shared -fPIC lib.c -o libx.so
nm -D libx.so | grep ' T '        # solo deberian quedar los simbolos publicos
