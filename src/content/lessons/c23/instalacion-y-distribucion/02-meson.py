executable('mates-cli', 'src/cli.c',
    dependencies: mates_dep,
    install: true,
    install_rpath: '$ORIGIN/../lib')

library('mates', fuentes,
    install: true,
    version: meson.project_version(),
    soversion: '1')

install_headers('include/mates.h', 'include/mates_vector.h', subdir: 'mates')
install_data('data/tablas.bin', install_dir: get_option('datadir') / 'mates')
install_man('doc/mates.1')
