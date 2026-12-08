project('colas', 'cpp', version: '1.2.0', meson_version: '>=1.3',
  default_options: ['cpp_std=c++23'])

colas_dep = declare_dependency(
  include_directories: include_directories('include'),
  compile_args: '-DCOLAS_CAPACIDAD=@0@'.format(get_option('capacidad')),
)
meson.override_dependency('colas', colas_dep)
