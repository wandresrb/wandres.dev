struct Cuenta {
    std::vector<int> movimientos;
    int saldo = 0;      // siempre es la suma de movimientos
};

void aplicar(Cuenta& c, const std::vector<int>& lote) {
    for (int m : lote) {
        c.movimientos.push_back(m);
        auditar(m);                   // lanza si m > 1000
        c.saldo += m;
    }
}
