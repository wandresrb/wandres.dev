# binario gemelo: mismo codigo, instrumentado para cobertura
clang -std=c23 -O0 -g -fprofile-instr-generate -fcoverage-mapping \
      main_corpus.c parser.c -o parser_cov

# ejecutar cada entrada del corpus acumulando perfiles
for f in corpus_min/*; do
  LLVM_PROFILE_FILE="perfiles/$(basename "$f").profraw" ./parser_cov "$f"
done

llvm-profdata merge -sparse perfiles/*.profraw -o corpus.profdata
llvm-cov show ./parser_cov -instr-profile=corpus.profdata \
         -format=html -output-dir=cov_corpus/
