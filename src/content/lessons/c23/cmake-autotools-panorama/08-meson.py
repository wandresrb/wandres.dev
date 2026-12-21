project('demo', 'c', default_options: ['c_std=c23', 'warning_level=3'])

nucleo = static_library('nucleo', 'src/parser.c', 'src/util.c',
                        include_directories: include_directories('include'))

executable('prog', 'src/main.c', link_with: nucleo)
