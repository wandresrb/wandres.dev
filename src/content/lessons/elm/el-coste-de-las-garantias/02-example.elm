-- No existe esto: una llamada directa que devuelva el valor
-- anchoDelTexto : String -> Float   -- imposible en Elm puro

-- Existe esto: un mensaje que sale y una suscripcion que recibe
port medirTexto : String -> Cmd msg

port textoMedido : (Float -> msg) -> Sub msg

-- La consecuencia de diseno: cualquier dato del exterior
-- llega mas tarde y llega como un Msg mas del bucle.
