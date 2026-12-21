-- El dato principal va al final: eso habilita el pipe
resumen : List Pedido -> String
resumen pedidos =
    pedidos
        |> List.filter esPagado
        |> List.map .total
        |> List.sum
        |> String.fromFloat

-- El pipe no es magia: solo aplica el argumento por la izquierda
-- x |> f  equivale exactamente a  f x
