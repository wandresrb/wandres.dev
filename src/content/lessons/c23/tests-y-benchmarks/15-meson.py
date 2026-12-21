add_test_setup('sanitizers',
    env: {
        'UBSAN_OPTIONS': 'halt_on_error=1:print_stacktrace=1',
        'ASAN_OPTIONS': 'detect_leaks=1:abort_on_error=1',
        'LSAN_OPTIONS': 'suppressions=tests/fugas_conocidas.txt',
    },
    timeout_multiplier: 20)
