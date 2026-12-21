-- tests/nucleo_spec.lua
local nucleo = require("miplugin.nucleo")

describe("nucleo.renombrar", function()
  local estado

  before_each(function()
    estado = { llamadas = 0 }        -- se reconstruye para cada caso
  end)

  after_each(function()
    estado = nil                     -- limpieza explicita, aunque aqui sea simbolica
  end)

  describe("cuando la linea contiene una asignacion", function()
    it("sustituye solo el primer identificador", function()
      local salida = nucleo.renombrar("total = a + total", "suma")
      assert.are.equal("suma = a + total", salida)
    end)

    it("conserva el resto de la linea intacto", function()
      local salida = nucleo.renombrar("  x = f(1)   -- nota", "y")
      assert.are.equal("  y = f(1)   -- nota", salida)
    end)
  end)

  describe("cuando la entrada es invalida", function()
    it("devuelve nil y un mensaje", function()
      local salida, err = nucleo.renombrar("sin asignacion", "y")
      assert.is_nil(salida)
      assert.are.equal("sin asignacion en la linea", err)
    end)

    it("rechaza un nombre vacio", function()
      local _, err = nucleo.renombrar("a = 1", "")
      assert.are.equal("argumentos invalidos", err)
    end)
  end)

  pending("normalizar nombres con acentos")
end)
