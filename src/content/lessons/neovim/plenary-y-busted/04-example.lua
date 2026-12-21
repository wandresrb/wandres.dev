assert.are.equal(3, 1 + 2)                        -- identidad, comparacion con dos iguales
assert.are.same({ 1, 2 }, { 1, 2 })               -- igualdad estructural, recursiva
assert.are_not.same({ a = 1 }, { a = 2 })         -- su negacion
assert.is_true(cond)                              -- exactamente true, no un valor veraz
assert.is_truthy(cond)                            -- cualquier cosa que no sea nil ni false
assert.is_nil(valor)
assert.has_error(function() explota() end, "mensaje esperado")
assert.has_no.errors(function() seguro() end)
assert.matches("^error:", mensaje)                -- patron de Lua, no expresion regular
