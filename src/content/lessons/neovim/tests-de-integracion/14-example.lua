-- Envolver el patron una vez y usarlo en toda la suite
local function esperar(cond, mensaje, plazo)
  assert.is_true(vim.wait(plazo or 2000, cond, 10), mensaje or "tiempo excedido")
end

it("carga los resultados del proceso externo", function()
  requiere.buscar("patron")
  esperar(function() return #requiere.resultados() > 0 end, "el proceso no devolvio nada")
  assert.are.equal("init.lua", requiere.resultados()[1].archivo)
end)
