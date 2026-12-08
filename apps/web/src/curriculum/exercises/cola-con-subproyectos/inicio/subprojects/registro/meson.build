project('registro', 'cpp', version: '0.3.0', meson_version: '>=1.3',
  default_options: ['cpp_std=c++23'])

inc = include_directories('include')
real = static_library('registro', 'src/real.cpp', include_directories: inc)
falso = static_library('registro_falso', 'src/falso.cpp', include_directories: inc)

registro_dep = declare_dependency(link_with: real, include_directories: inc)
registro_falso_dep = declare_dependency(link_with: falso, include_directories: inc)
