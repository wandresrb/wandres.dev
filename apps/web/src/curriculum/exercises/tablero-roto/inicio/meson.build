project('tablero', 'cpp',
  version: '1.2.0',
  meson_version: '>=1.3',
)

subdir('pruebas')

conf = configuration_data()
conf.set_quoted('VERSION_TABLERO', '1.1.0')
conf.set('LIMITE_TABLERO', 10)
configure_file(input: 'src/version.hpp.in', output: 'version.hpp', configuration: conf)

contadores = static_library('contadores', 'lib/contadores.cpp',
  include_directories: 'include',
  cpp_args: ['-DCONTADORES_ANCHO_64'],
)

contadores_dep = declare_dependency(link_with: contadores)

executable('session', 'src/session.cpp', dependencies: contadores_dep)
