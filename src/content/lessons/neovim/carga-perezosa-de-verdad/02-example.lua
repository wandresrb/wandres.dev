return {
  -- Por evento: registra un autocomando
  { "lewis6991/gitsigns.nvim", event = { "BufReadPre", "BufNewFile" }, opts = {} },

  -- Por comando: crea una orden de usuario provisional
  { "nvim-telescope/telescope.nvim", cmd = "Telescope", opts = {} },

  -- Por mapeo: crea el mapeo provisional, con su descripcion
  { "folke/trouble.nvim", keys = { { "<leader>xx", "<cmd>Trouble<cr>", desc = "diagnosticos" } } },

  -- Por tipo de archivo: autocomando de FileType
  { "mrcjkb/rustaceanvim", ft = "rust" },

  -- Diferido sin disparador: lo cargara otro plugin que dependa de el
  { "nvim-lua/plenary.nvim", lazy = true },
}
