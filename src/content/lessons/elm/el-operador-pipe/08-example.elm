-- Sin tuberia: tres nombres intermedios que no significan nada
actualizar msg modelo =
    let
        conFiltro =
            aplicarFiltro modelo

        ordenado =
            reordenar conFiltro

        recontado =
            recalcularTotales ordenado
    in
    ( recontado, Cmd.none )

-- Con tuberia: los tres pasos, sin los tres nombres inventados
actualizarLimpio msg modelo =
    ( modelo
        |> aplicarFiltro
        |> reordenar
        |> recalcularTotales
    , Cmd.none
    )
