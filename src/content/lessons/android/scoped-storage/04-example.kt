val peticion = MediaStore.createWriteRequest(resolver, listOf(uriAjena))
lanzadorDeIntent.launch(IntentSenderRequest.Builder(peticion).build())
