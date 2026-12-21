clang -std=c23 -O0 -g -fprofile-instr-generate -fcoverage-mapping prog.c -o prog
LLVM_PROFILE_FILE=prog.profraw ./prog
llvm-profdata merge -sparse prog.profraw -o prog.profdata
llvm-cov show ./prog -instr-profile=prog.profdata -format=html -output-dir=cov/
llvm-cov report ./prog -instr-profile=prog.profdata
