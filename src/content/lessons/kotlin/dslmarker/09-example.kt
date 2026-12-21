val pagina = html {
    head {
        titulo("Informe")
        head { }        // error: solo el receptor mas cercano es accesible
        body { }        // error: mismo motivo
    }
    body { }            // valido: aqui el receptor mas cercano es HtmlBuilder
}
