static BloqueLibre *fusionar(BloqueLibre *b) {
    size_t t = TAM(b->cabecera);

    BloqueLibre *sig = (BloqueLibre *)((unsigned char *)b + t);
    if (!(sig->cabecera & EN_USO)) {               // hacia delante
        sacar_de_bin(sig);
        t += TAM(sig->cabecera);
    }
    if (!(b->cabecera & ANTERIOR_USO)) {           // hacia atras, via pie
        size_t tp = *((size_t *)b - 1);
        b = (BloqueLibre *)((unsigned char *)b - tp);
        sacar_de_bin(b);
        t += tp;
    }
    poner_cabecera(b, t, b->cabecera & ANTERIOR_USO);
    poner_pie(b, t);
    return b;
}
