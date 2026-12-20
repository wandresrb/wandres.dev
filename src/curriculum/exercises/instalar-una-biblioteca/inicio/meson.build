project('saludo', 'cpp', version: '1.3.0', meson_version: '>=1.3',
  default_options: ['cpp_std=c++23', 'prefix=/opt/wandres', 'libdir=lib'])

inc = include_directories('include')
lib = static_library('saludo', 'src/saludo.cpp', include_directories: inc)
executable('session', 'src/session.cpp', include_directories: inc, link_with: lib)
