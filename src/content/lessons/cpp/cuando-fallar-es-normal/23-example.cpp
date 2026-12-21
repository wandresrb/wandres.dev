return leer_monto(resto).transform([&](int monto) {
    return Asiento{cuenta, monto};
});
