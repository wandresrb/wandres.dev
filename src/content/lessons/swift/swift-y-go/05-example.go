func cargar(ids []int) []Perfil {
    ch := make(chan Perfil, len(ids))
    for _, id := range ids {
        go func(i int) { ch <- api.Perfil(i) }(id)   // sin arbol, sin padre
    }
    out := make([]Perfil, 0, len(ids))
    for range ids { out = append(out, <-ch) }
    return out
}
