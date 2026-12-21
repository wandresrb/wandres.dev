vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").zimbu = {
      install_info = {
        url = "https://github.com/zimbulang/tree-sitter-zimbu",
        -- claves opcionales
        -- revision = "<sha>", -- commit concreto; HEAD si falta
        branch = "develop",    -- solo si no es la rama por defecto
        location = "parser",   -- subdirectorio dentro de un monorepo
        generate = true,       -- el repo no trae src/parser.c generado
        generate_from_json = false,
        queries = "queries/neovim",
      },
    }
  end,
})

-- Si el nombre del parser no coincide con el tipo de archivo, regístralo
vim.treesitter.language.register("zimbu", { "zu" })
