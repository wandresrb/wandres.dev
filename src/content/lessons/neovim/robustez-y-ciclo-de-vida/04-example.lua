local en_curso = {}

local function relanzar(bufnr, cmd, cb)
  local previo = en_curso[bufnr]
  if previo and not previo:is_closing() then
    previo:kill('sigterm')
  end
  en_curso[bufnr] = vim.system(cmd, { text = true, timeout = 10000 }, function(obj)
    en_curso[bufnr] = nil
    if obj.signal ~= 0 then return end   -- lo matamos nosotros: no publiques
    cb(obj)
  end)
end
