-- Elm: la funcion dice literalmente que hace, sin abstraccion intermedia
List.map : (a -> b) -> List a -> List b
Maybe.map : (a -> b) -> Maybe a -> Maybe b
Result.map : (a -> b) -> Result e a -> Result e b
