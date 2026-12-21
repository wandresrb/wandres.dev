project('mates', 'c',
    version: '1.4.0',
    license: 'MIT',
    meson_version: '>=1.3.0',
    default_options: [
        'c_std=c23',
        'warning_level=3',
        'werror=true',
        'default_library=static',
    ])
