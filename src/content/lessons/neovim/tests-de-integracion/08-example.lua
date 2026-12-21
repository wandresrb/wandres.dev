local helpers = require("tests.helpers")

it("comenta el bloque seleccionado y deja el cursor donde estaba", function()
  helpers.con_buffer({ "local a = 1", "local b = 2", "local c = 3" }, "lua", function(buf)
    vim.api.nvim_win_set_cursor(0, { 1, 0 })
    vim.cmd("normal! Vj")                       -- seleccion visual de dos lineas
    vim.cmd("normal gc")                        -- el mapeo bajo prueba, con remapeos

    assert.are.same({ "-- local a = 1", "-- local b = 2", "local c = 3" }, helpers.lineas(buf))
    assert.are.same({ 1, 0 }, vim.api.nvim_win_get_cursor(0))
    assert.are.equal("n", vim.api.nvim_get_mode().mode)
  end)
end)
