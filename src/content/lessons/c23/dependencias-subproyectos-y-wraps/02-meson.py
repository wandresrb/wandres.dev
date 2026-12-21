zlib = dependency('zlib', version: '>=1.2.11')
hilos = dependency('threads')
sqlite = dependency('sqlite3', required: false)
cripto = dependency('libcrypto', required: get_option('tls'))

executable('servidor', 'main.c',
    dependencies: [zlib, hilos, cripto])
