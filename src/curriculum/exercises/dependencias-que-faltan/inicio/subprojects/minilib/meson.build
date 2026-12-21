project('minilib', 'cpp', version: '2.1.0', meson_version: '>=1.3',
  default_options: ['cpp_std=c++23'])

inc = include_directories('include')
lib = static_library('minilib', 'src/minilib.cpp', include_directories: inc)
minilib_dep = declare_dependency(link_with: lib, include_directories: inc)
