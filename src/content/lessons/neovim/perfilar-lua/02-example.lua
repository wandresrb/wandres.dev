local function medir(etiqueta, fn, repeticiones)
  repeticiones = repeticiones or 1
  fn()                                   -- descartada: calienta cache y compilador
  local muestras = {}
  for i = 1, repeticiones do
    local t0 = vim.uv.hrtime()
    fn()
    muestras[i] = (vim.uv.hrtime() - t0) / 1e6
  end
  table.sort(muestras)
  local mediana = muestras[math.ceil(#muestras / 2)]
  print(("%-24s mediana %8.3f ms   min %8.3f   max %8.3f")
    :format(etiqueta, mediana, muestras[1], muestras[#muestras]))
  return mediana
end
