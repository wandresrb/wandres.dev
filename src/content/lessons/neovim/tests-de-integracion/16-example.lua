before_each(function()
  vim.api.nvim_exec_autocmds("User", { pattern = "MiPluginReset" })
  estado = require("miplugin.estado").nuevo()          -- reconstruido por caso, no compartido
end)

it("usa los simbolos del servidor cuando esta adjunto", function()
  helpers.con_buffer({ "local x = 1" }, "lua", function(buf)
    esperar(function()
      return #vim.lsp.get_clients({ bufnr = buf }) > 0
    end, "ningun cliente se adjunto al buffer")

    local nombres = require("miplugin").simbolos(buf)
    table.sort(nombres)                                  -- orden estable antes de comparar
    assert.are.same({ "x" }, nombres)
  end)
end)
