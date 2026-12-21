-- Las cuatro ausencias que definen la clausura de Elm
-- 1. No hay conversion forzada entre tipos
-- 2. No hay declaracion de firma para valores externos
-- 3. No hay excepciones que capturar ni fallos que ignorar
-- 4. No hay efecto que una firma no anuncie

-- Todo valor externo entra por aqui, y esta es la unica puerta
decodificar : Decode.Value -> Result Decode.Error Configuracion
