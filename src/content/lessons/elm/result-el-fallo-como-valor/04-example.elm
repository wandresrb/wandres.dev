-- Maybe: la ausencia es autoexplicativa
buscarEnAgenda : String -> Dict String Telefono -> Maybe Telefono

-- Result: el fallo necesita contar cual de las reglas se incumplio
validarFormulario : Campos -> Result ErrorFormulario Registro

-- Puentes explicitos entre ambos mundos, cuando cambia lo que necesitas saber
-- Result.toMaybe : Result e a -> Maybe a
-- Result.fromMaybe : e -> Maybe a -> Result e a
