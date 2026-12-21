:autocmd BufWritePre              " todo lo que escucha ese evento
:autocmd dios_formato             " todo lo del grupo, sea cual sea el evento
:autocmd dios_formato BufWritePre " la interseccion de ambos
:autocmd FileType lua             " el evento con ese patron concreto
:autocmd * <buffer>               " lo atado al buffer actual (leccion 9.3)
:verbose autocmd BufWritePre      " y ademas, DESDE DONDE se definio cada uno
