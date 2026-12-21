:g/^function/s/foo/bar/g        " solo dentro de las líneas que empiezan por function
:v/^#/s/\s\+$//g                " limpia espacios finales excepto en comentarios
:g/^\s*\/\//s/TODO/PENDIENTE/g  " solo dentro de los comentarios
