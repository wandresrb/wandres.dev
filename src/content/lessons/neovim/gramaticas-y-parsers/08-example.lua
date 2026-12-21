-- Asociar tipos de archivo a un lenguaje ya instalado
vim.treesitter.language.register("bash", { "zsh", "sh" })

-- Cargar un parser desde una ruta arbitraria
vim.treesitter.language.add("mi_dsl", { path = "/opt/parsers/mi_dsl.so" })

-- Que tipo de archivo usa que lenguaje, y al reves
print(vim.treesitter.language.get_lang("zsh"))
vim.print(vim.treesitter.language.get_filetypes("bash"))

-- Activar el arbol y el resaltado en el buffer actual
vim.treesitter.start()
