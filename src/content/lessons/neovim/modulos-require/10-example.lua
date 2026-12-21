:lua vim.print(vim.tbl_count(package.loaded))       -- cuantos modulos vivos
:lua vim.print(package.loaded["mi.git"] ~= nil)     -- esta cargado
