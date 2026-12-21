gl = dependency('gl', method: 'pkg-config')
llvm = dependency('llvm', method: 'config-tool', version: '>=17.0')
libm = meson.get_compiler('c').find_library('m', required: false)
