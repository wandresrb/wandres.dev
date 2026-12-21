# CmpLog: un segundo binario instrumentado que registra operandos
export AFL_LLVM_CMPLOG=1
afl-clang-lto -std=c23 -g harness.c parser.c -o fuzz_parser_cmplog
unset AFL_LLVM_CMPLOG

afl-fuzz -i semillas/ -o salida/ -x formato.dict \
         -c ./fuzz_parser_cmplog -- ./fuzz_parser
