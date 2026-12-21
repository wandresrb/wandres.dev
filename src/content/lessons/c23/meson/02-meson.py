project('mi_proyecto', 'c',
    version: '1.0.0',
    default_options: ['c_std=c23', 'warning_level=3', 'werror=true'])

executable('prog', 'main.c', 'mates.c')
