-- El original en Elm: cuatro estados y ni uno mas.

type Peticion e a
    = Ociosa
    | Cargando
    | Fallida e
    | Lista a

ver : Peticion Error Informe -> Html Msg
ver peticion =
    case peticion of
        Ociosa -> vacio
        Cargando -> hilandero
        Fallida e -> aviso e
        Lista informe -> tabla informe
