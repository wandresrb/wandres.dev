-- Composicion hacia adelante y hacia atras
(>>) : (a -> b) -> (b -> c) -> (a -> c)
(<<) : (b -> c) -> (a -> b) -> (a -> c)

-- Encadenar produce un dato; componer produce una funcion
"elm" |> String.toUpper |> String.reverse      -- "MLE" : String
String.toUpper >> String.reverse               -- String -> String

-- Y por eso una definicion puede prescindir del argumento
gritarAlReves : String -> String
gritarAlReves =
    String.toUpper >> String.reverse

-- La misma funcion, escrita con el argumento a la vista
gritarAlRevesExplicita : String -> String
gritarAlRevesExplicita texto =
    texto |> String.toUpper |> String.reverse
