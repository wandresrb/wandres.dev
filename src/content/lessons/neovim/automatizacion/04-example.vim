:g/TODO/d              " borra todas las líneas con TODO
:g/^$/d                " borra todas las líneas vacías
:g/error/              " lista las líneas con 'error' sin tocar nada
:g/error/#             " igual, pero con el número de línea delante
:10,50g/foo/d          " solo entre las líneas 10 y 50
