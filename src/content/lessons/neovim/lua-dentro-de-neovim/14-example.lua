vim.fn.setqflist({ { filename = "a.lua", lnum = 1, text = "aviso" } })  -- lista
vim.fn.json_encode(vim.empty_dict())          --> {}   y no []
if vim.fn.filereadable(ruta) == 1 then end    -- comparacion explicita
print(#"añadir", vim.fn.strchars("añadir"))   --> 7  6   bytes frente a caracteres
