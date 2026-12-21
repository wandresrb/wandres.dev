" numerar líneas
:%s/^/\=line('.') . '. '/

" duplicar cada número que encuentre
:%s/\v\d+/\=submatch(0) * 2/g

" y con Lua, para lo que se ponga difícil
:%s/\v\w+/\=luaeval("_A:upper()", submatch(0))/g
