:g/^Capítulo/+1d       " borra la línea SIGUIENTE a cada 'Capítulo'
:g/^}/-1d              " borra la línea ANTERIOR a cada llave de cierre
:g/^BEGIN/,/^END/d     " borra desde cada BEGIN hasta su END
:g/^class/+1,+3>       " indenta las tres líneas siguientes a cada class
