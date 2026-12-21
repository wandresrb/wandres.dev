project('texto-util', 'cpp',
  version: '0.4.0',
  meson_version: '>=1.3',
  default_options: ['cpp_std=c++20'],
)

# Compila todo junto, sin avisos, sin sanitizadores y sin pruebas.
executable('session',
  'session.cpp',
  'lib/texto.cpp',
  'lib/heredado.cpp',
  include_directories: 'include',
)
