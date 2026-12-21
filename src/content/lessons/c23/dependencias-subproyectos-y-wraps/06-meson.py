if sqlite.found()
    conf.set10('CON_SQLITE', true)
    fuentes += files('src/persistencia_sqlite.c')
else
    fuentes += files('src/persistencia_memoria.c')
endif
