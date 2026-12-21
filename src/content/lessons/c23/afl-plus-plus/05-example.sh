afl-clang-lto -std=c23 -g -fsanitize=address harness.c parser.c -o fuzz_parser
