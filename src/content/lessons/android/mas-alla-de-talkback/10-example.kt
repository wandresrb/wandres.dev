val requester = remember { FocusRequester() }

Column(Modifier.focusGroup()) {
    TextField(
        value = texto,
        onValueChange = { texto = it },
        modifier = Modifier
            .focusRequester(requester)
            .onFocusChanged { estado -> resaltado = estado.isFocused },
    )
}
