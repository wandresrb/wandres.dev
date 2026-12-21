./fuzz_parser artefactos/crash-3f9a1c        # una sola ejecucion, con el informe
./fuzz_parser corpus/ -artifact_prefix=artefactos/ -fork=1 -ignore_crashes=1
