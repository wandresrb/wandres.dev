gcc -std=c23 -O0 -g --coverage prog.c -o prog   # arcs mas test-coverage
./prog                                          # genera prog.gcda
gcov prog.c                                     # informe por linea

# informes agregados y legibles
gcovr --html-details -o cobertura/index.html --exclude 'tests/'
lcov --capture --directory . --output-file cov.info && genhtml cov.info -o html/
