return {
"lewis6991/gitsigns.nvim",
event = { "BufReadPre", "BufNewFile" },
opts = {
    -- Los seis signos. Si dejas alguno vacío, ese cambio es INVISIBLE:
    -- una línea borrada sin signo no existe para ti.
    signs = {
      add          = { text = "▎" },
      change       = { text = "▎" },
      delete       = { text = "_" },
      topdelete    = { text = "‾" },   -- borrado en la primera línea
      changedelete = { text = "~" },   -- cambiada Y con líneas borradas
      untracked    = { text = "┆" },
    },
    on_attach = function(bufnr)
      local gs = require("gitsigns")
      local map = function(modo, k, fn, desc)
        vim.keymap.set(modo, k, fn, { buffer = bufnr, desc = desc })
      end

      -- Saltos repetibles con ; y , (lección 3.3). Si no tienes el plugin
      -- de textobjects, el pcall deja los saltos normales y no rompe nada.
      local ok, rep = pcall(require, "nvim-treesitter-textobjects.repeatable_move")
      local ir = ok
        and rep.make_repeatable_move(function(o) gs.nav_hunk(o.forward and "next" or "prev") end)
        or function(o) gs.nav_hunk(o.forward and "next" or "prev") end

      map("n", "]h", function() ir({ forward = true }) end, "Siguiente hunk")
      map("n", "[h", function() ir({ forward = false }) end, "Hunk anterior")
      map("n", "]H", function() gs.nav_hunk("last") end, "Último hunk")
      map("n", "[H", function() gs.nav_hunk("first") end, "Primer hunk")

      -- OJO con el rango en Visual: sin él, seleccionas tres líneas y
      -- gitsigns hace stage del hunk ENTERO. Falla en silencio.
      map("n", "<leader>hs", gs.stage_hunk, "Stage hunk")
      map("n", "<leader>hr", gs.reset_hunk, "Reset hunk")
      map("x", "<leader>hs", function()
        gs.stage_hunk({ vim.fn.line("."), vim.fn.line("v") })
      end, "Stage de la selección")
      map("x", "<leader>hr", function()
        gs.reset_hunk({ vim.fn.line("."), vim.fn.line("v") })
      end, "Reset de la selección")

      map("n", "<leader>hp", gs.preview_hunk, "Previsualizar hunk")
      map("n", "<leader>hi", gs.preview_hunk_inline, "Previsualizar en línea")
      map("n", "<leader>hb", function() gs.blame_line({ full = true }) end, "Blame de la línea")
      map("n", "<leader>hB", function() gs.blame() end, "Blame del archivo")
    end,
},
}
