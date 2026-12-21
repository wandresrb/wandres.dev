add_test_setup('valgrind',
    exe_wrapper: ['valgrind', '--leak-check=full', '--error-exitcode=1'],
    timeout_multiplier: 20)

add_test_setup('estricto',
    env: {'UBSAN_OPTIONS': 'halt_on_error=1:print_stacktrace=1'},
    timeout_multiplier: 5,
    is_default: false)
