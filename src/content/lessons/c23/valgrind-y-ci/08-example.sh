#!/usr/bin/env bash
set -euo pipefail

export ASAN_OPTIONS=detect_leaks=1:halt_on_error=1:abort_on_error=1:strict_string_checks=1
export UBSAN_OPTIONS=print_stacktrace=1:halt_on_error=1
export TSAN_OPTIONS=halt_on_error=1:second_deadlock_stack=1
export LSAN_OPTIONS=suppressions=ci/lsan.supp

# 1. el compilador como primer filtro: es gratis y encuentra muchisimo
gcc -std=c23 -Wall -Wextra -Wpedantic -Werror -fanalyzer -c src/*.c -o /dev/null

# 2. la bateria dinamica
meson test -C build-asan --print-errorlogs
meson test -C build-tsan --print-errorlogs
meson test -C build-val  --setup=valgrind --print-errorlogs
