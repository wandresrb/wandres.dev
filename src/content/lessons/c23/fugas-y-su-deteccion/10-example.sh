gcc -g -O1 -fno-omit-frame-pointer -fsanitize=address fuga.c -o fuga
ASAN_OPTIONS=detect_leaks=1:abort_on_error=1 ./fuga
