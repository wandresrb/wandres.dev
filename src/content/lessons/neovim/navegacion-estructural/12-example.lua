local pilas = {}   -- una pila de nodos por buffer

local function mismo_rango(a, b)
  local a1, a2, a3, a4 = a:range()
  local b1, b2, b3, b4 = b:range()
  return a1 == b1 and a2 == b2 and a3 == b3 and a4 == b4
end

local function seleccionar(nodo)
  local sr, sc, er, ec = nodo:range()
  vim.fn.setpos("'<", { 0, sr + 1, sc + 1, 0 })
  vim.fn.setpos("'>", { 0, er + 1, ec, 0 })
  vim.cmd("normal! gv")
end

local function crecer()
  local buf = vim.api.nvim_get_current_buf()
  local pila = pilas[buf] or {}
  local actual = pila[#pila]
  if not actual then
    actual = vim.treesitter.get_node()
    if not actual then return end
    pila[#pila + 1] = actual
  else
    local padre = actual:parent()
    -- ignora ancestros que no amplian el rango: no aportan nada visible
    while padre and mismo_rango(padre, actual) do padre = padre:parent() end
    if not padre then return end
    pila[#pila + 1] = padre
  end
  pilas[buf] = pila
  seleccionar(pila[#pila])
end

local function decrecer()
  local buf = vim.api.nvim_get_current_buf()
  local pila = pilas[buf]
  if not pila or #pila < 2 then return end
  pila[#pila] = nil
  seleccionar(pila[#pila])
end

-- Teclas propias, para no pisar las nativas an / in / ]n / [n.
-- Y nunca Ctrl-Espacio ni Tab: esas son del completado.
vim.keymap.set({ "n", "x" }, "<CR>", crecer, { desc = "crecer seleccion" })
vim.keymap.set("x", "<BS>", decrecer, { desc = "reducir seleccion" })
