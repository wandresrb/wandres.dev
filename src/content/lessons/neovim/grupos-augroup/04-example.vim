augroup formato
autocmd!
autocmd BufWritePre *.lua,*.rs lua vim.lsp.buf.format()
augroup END
