-- Mal: apuesta sobre el reloj. Pasa en tu portatil, falla en el servidor
vim.cmd("sleep 100m")
assert.are.equal("listo", estado.fase)

-- Bien: condicion explicita, plazo generoso, sondeo frecuente
local ok = vim.wait(2000, function() return estado.fase == "listo" end, 10)
assert.is_true(ok, "el analisis no termino dentro del plazo")
assert.are.equal("listo", estado.fase)
