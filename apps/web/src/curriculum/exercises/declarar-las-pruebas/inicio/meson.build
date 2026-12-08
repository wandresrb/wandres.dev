project('calc', 'cpp', version: '1.0', meson_version: '>=1.3',
  default_options: ['cpp_std=c++23'])

calc = static_library('calc', 'src/calc.cpp')
executable('session', 'src/session.cpp', link_with: calc)
