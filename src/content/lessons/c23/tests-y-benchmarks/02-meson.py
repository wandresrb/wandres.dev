prueba_vector = executable('prueba_vector', 'tests/vector.c',
    dependencies: mates_dep,
    build_by_default: false)

test('vector basico', prueba_vector,
    suite: 'unidad',
    timeout: 30)

test('vector con datos grandes', prueba_vector,
    args: ['--tamano', '10000000'],
    suite: ['unidad', 'lento'],
    timeout: 300,
    env: {'MATES_SEMILLA': '42'})

test('rechaza tamano negativo', prueba_vector,
    args: ['--tamano', '-1'],
    should_fail: true)
