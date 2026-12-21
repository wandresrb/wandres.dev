clang -std=c23 -g -O1 -fsanitize=fuzzer,address,undefined \
      -fno-omit-frame-pointer harness.c parser.c -o fuzz_parser
./fuzz_parser corpus/
