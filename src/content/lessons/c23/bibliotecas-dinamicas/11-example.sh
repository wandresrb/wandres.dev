gcc -std=c23 -fPIC -fvisibility=hidden -c *.c
gcc -shared *.o -Wl,--version-script=util.map -o libutil.so
