struct PagoView: View {
    @State private var concepto = ""
    @State private var importe: Decimal = 0
    @State private var unidades = 1

    var body: some View {
        Form {
            TextField("Concepto", text: $concepto)
            TextField("Importe", value: $importe,
                      format: .currency(code: "EUR"))
            TextField("Unidades", value: $unidades,
                      format: .number.precision(.fractionLength(0)))
        }
    }
}
