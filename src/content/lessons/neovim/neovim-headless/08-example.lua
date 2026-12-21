-- tests/ejecutar.lua: recibe los argumentos en una variable global y sale con codigo propio
local patron, fallos = (_G.arg or {})[2] or "", 0
for _, archivo in ipairs(vim.fn.glob("tests/**/*_spec.lua", true, true)) do
  if archivo:find(patron, 1, true) then
    local ok, err = pcall(dofile, archivo)
    if not ok then
      fallos = fallos + 1
      io.stderr:write(("fallo en %s: %s\n"):format(archivo, err))
    end
  end
end
os.exit(fallos == 0 and 0 or 1)
