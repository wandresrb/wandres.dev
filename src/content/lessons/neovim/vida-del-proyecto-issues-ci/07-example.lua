describe("anotaciones", function()
  it("marca la funcion actual al ejecutar el comando", function()
    local buf = vim.api.nvim_create_buf(false, true)
    vim.api.nvim_buf_set_lines(buf, 0, -1, false, { "local function f() end" })
    vim.api.nvim_set_current_buf(buf)

    require("mi-plugin").setup({})
    vim.cmd("MiPluginAnotar")

    local ns = vim.api.nvim_create_namespace("mi-plugin")
    local marcas = vim.api.nvim_buf_get_extmarks(buf, ns, 0, -1, {})
    assert.equals(1, #marcas)
  end)
end)
