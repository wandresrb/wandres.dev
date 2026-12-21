local proc = vim.system({ 'sort' }, { stdin = true, text = true }, on_done)
proc:write({ 'pera', 'manzana' })  -- una lista escribe cada elemento con su \n
proc:write(nil)                    -- cierra stdin: sort ya puede ordenar
print(proc.pid)                    -- identificador real en el sistema
-- proc:kill('sigterm')            -- si te arrepientes; también acepta el número 15
