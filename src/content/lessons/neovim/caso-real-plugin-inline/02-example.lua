local M = {}
local ns = vim.api.nvim_create_namespace("anchoaviso.inline")
local LIMITE = 80

local function pintar(bufnr, desde, hasta)
  vim.api.nvim_buf_clear_namespace(bufnr, ns, desde, hasta)
  local lineas = vim.api.nvim_buf_get_lines(bufnr, desde, hasta, false)

  for i, linea in ipairs(lineas) do
    local ancho = vim.fn.strdisplaywidth(linea)
    if ancho > LIMITE then
      vim.api.nvim_buf_set_extmark(bufnr, ns, desde + i - 1, 0, {
        sign_text = "▸",
        sign_hl_group = "DiagnosticSignWarn",
        virt_text = { { "  +" .. (ancho - LIMITE) .. " col", "DiagnosticVirtualTextWarn" } },
        virt_text_pos = "eol",
        priority = 120,
      })
    end
  end
end
