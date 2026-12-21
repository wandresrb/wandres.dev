struct PantallaDeCompra: View {
    var body: some View {
        SubscriptionStoreView(groupID: "21473986")
            .subscriptionStoreControlStyle(.prominentPicker)
            .storeButton(.visible, for: .restorePurchases)
            .onInAppPurchaseCompletion { _, resultado in
                if case .success = resultado { await derechos.recalcular() }
            }
    }
}
