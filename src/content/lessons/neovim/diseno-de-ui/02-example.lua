local hallazgos = analizar(buf)   -- lista de posiciones con texto

-- Agenda: el usuario los va a recorrer uno por uno
vim.fn.setqflist({}, " ", { title = "Hallazgos", items = hallazgos })

-- Hecho puntual: queda en el historial y no interrumpe
vim.notify(("%d hallazgos"):format(#hallazgos), vim.log.levels.INFO)

-- Ambiental: acompana la linea sin exigir nada
for _, h in ipairs(hallazgos) do
  vim.api.nvim_buf_set_extmark(buf, ns, h.lnum - 1, 0, {
    virt_text = { { h.text, "Comment" } }, virt_text_pos = "eol",
  })
end
