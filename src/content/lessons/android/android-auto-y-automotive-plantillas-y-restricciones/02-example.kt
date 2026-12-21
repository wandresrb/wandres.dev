class PantallaDeAparcamientos(carContext: CarContext) : Screen(carContext) {
    override fun onGetTemplate(): Template {
        val constructor = ItemList.Builder()
        aparcamientosCercanos().take(6).forEach { sitio ->
            constructor.addItem(
                Row.Builder()
                    .setTitle(sitio.nombre)
                    .addText(sitio.distanciaLegible)
                    .setOnClickListener { abrirDetalle(sitio.id) }
                    .build()
            )
        }
        return ListTemplate.Builder()
            .setSingleList(constructor.build())
            .setTitle("Aparcamientos cerca")
            .setHeaderAction(Action.BACK)
            .build()
    }
}
