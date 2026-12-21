-- Ciclo: Pedido necesita Cliente y Cliente necesita Pedido
module Pedido exposing (..)
import Cliente

module Cliente exposing (..)
import Pedido        -- el compilador lo rechaza

-- Maniobra 1: bajar el tipo compartido a una hoja
module Id exposing (Id, deTexto, aTexto)

-- Maniobra 2: fusionar lo que era un solo concepto
module Compra exposing (Pedido, Cliente, asociar)

-- Maniobra 3: invertir con un parametro en vez de importar
historialDe : (Id -> Maybe Pedido) -> Cliente -> List Pedido
