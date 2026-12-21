gcc -std=c23 -O2 -fPIC -shared -o mialloc.so mialloc.c
LD_PRELOAD=./mialloc.so ./programa_real          # sin recompilar nada

hyperfine --warmup 3 './programa_real' 'LD_PRELOAD=./mialloc.so ./programa_real'
perf stat -e page-faults,cache-misses,dTLB-load-misses ./programa_real
/usr/bin/time -v ./programa_real | grep 'Maximum resident'
