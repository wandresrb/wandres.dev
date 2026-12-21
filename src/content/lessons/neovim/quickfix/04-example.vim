:cexpr system('mi-linter --formato-corto')
:cexpr systemlist('rg --vimgrep TODO')
:caddexpr expand('%') . ':' . line('.') . ': anotación mía'
