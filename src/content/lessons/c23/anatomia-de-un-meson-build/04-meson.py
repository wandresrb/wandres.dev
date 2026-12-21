inc = include_directories('include')

fuentes = files(
    'src/vector.c',
    'src/matriz.c',
)

mates = library('mates', fuentes,
    include_directories: inc,
    c_args: ['-DMATES_INTERNO=1'],
    gnu_symbol_visibility: 'hidden',
    version: meson.project_version(),
    soversion: '1',
    install: true)

mates_dep = declare_dependency(
    link_with: mates,
    include_directories: inc)

executable('demo', 'demo/main.c', dependencies: mates_dep)
