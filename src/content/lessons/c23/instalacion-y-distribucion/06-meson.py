pkg = import('pkgconfig')

pkg.generate(mates,
    name: 'mates',
    filebase: 'mates',
    description: 'Algebra lineal minima para sistemas empotrados',
    version: meson.project_version(),
    subdirs: 'mates',
    requires: ['zlib'],
    requires_private: ['libm'])
