# el mismo código, dos jueces
gcc   -std=c23 -Wall -Wextra -Werror prog.c -o prog_gcc
clang -std=c23 -Wall -Wextra -Werror prog.c -o prog_clang
