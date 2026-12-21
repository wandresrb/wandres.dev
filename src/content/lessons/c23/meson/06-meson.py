# una biblioteca propia
milib = library('mates', 'mates.c', install: true)

# un ejecutable que la usa
executable('prog', 'main.c', link_with: milib)

# una dependencia externa del sistema
m_dep = dependency('threads')         # busca la librería de hilos
zlib = dependency('zlib', required: false)
executable('app', 'app.c', dependencies: [m_dep, zlib])
