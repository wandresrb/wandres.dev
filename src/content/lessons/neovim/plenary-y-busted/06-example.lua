it("avisa una sola vez cuando no hay coincidencia", function()
  local avisos = {}
  local editor = {
    lineas   = function() return { "sin asignacion" } end,
    escribir = function() error("no deberia escribir") end,
    avisar   = function(msg) avisos[#avisos + 1] = msg end,
  }

  local s = spy.on(editor, "avisar")
  require("miplugin.adaptador").nuevo(editor):renombrar(0, 1, "y")

  assert.spy(s).was.called(1)
  assert.spy(s).was.called_with("sin asignacion en la linea")
  assert.are.same({ "sin asignacion en la linea" }, avisos)
end)
