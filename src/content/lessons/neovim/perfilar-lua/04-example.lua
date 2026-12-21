local p = require("jit.p")

-- f = agrupar por funcion, l = por linea, v = mostrar estados de la maquina virtual
-- i5 = muestrear cada 5 ms, m1 = ocultar lo que no llegue al 1 por ciento
p.start("fli5m1", "/tmp/perfil.txt")

for _ = 1, 200 do
  vim.treesitter.get_parser(0):parse()
end

p.stop()
vim.cmd.edit("/tmp/perfil.txt")
