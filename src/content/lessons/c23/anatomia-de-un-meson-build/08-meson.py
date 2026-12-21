option('telemetria', type: 'boolean', value: false,
       description: 'Compila el modulo de telemetria')

option('backend', type: 'combo', choices: ['epoll', 'kqueue', 'poll'],
       value: 'poll', description: 'Multiplexor de eventos')

option('zlib', type: 'feature', value: 'auto',
       description: 'Compresion con zlib')

option('max_conexiones', type: 'integer', min: 1, max: 65535, value: 1024)
