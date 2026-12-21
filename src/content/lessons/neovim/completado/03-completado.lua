-- El menú aparece solo mientras escribes.
vim.o.autocomplete = true

-- Retardo antes de abrirlo (0 por defecto). Súbelo un poco si te molesta
-- que salte a media palabra.
vim.o.autocompletedelay = 50

-- Cómo se comporta el menú.
vim.opt.completeopt = {
  "menuone",  -- muestra el menú aunque solo haya un candidato
  "popup",    -- ventana flotante con la info del candidato seleccionado
  "fuzzy",    -- coincidencia difusa: perdona letras saltadas
}

-- De dónde salen los candidatos, en orden. El "^5" limita cada fuente
-- a 5 resultados para que el menú no se convierta en una lista infinita.
vim.opt.complete = { ".^5", "w^5", "b^5", "u^5" }
