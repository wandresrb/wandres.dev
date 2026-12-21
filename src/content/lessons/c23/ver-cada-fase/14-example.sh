gcc -std=c23 -S -O0 prog.c -o o0.s
gcc -std=c23 -S -O2 prog.c -o o2.s
wc -l o0.s o2.s
diff -u o0.s o2.s | head -60
