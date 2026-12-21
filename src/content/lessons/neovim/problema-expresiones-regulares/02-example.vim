syntax region cComment start="/\*" end="\*/" contains=cTodo
syntax region cString  start=+"+ skip=+\\"+ end=+"+ contains=cFormat
syntax match  cNumber  "\<\d\+\>"
highlight link cComment Comment
