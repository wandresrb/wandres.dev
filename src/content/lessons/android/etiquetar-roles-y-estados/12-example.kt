Row(
    modifier = Modifier.clearAndSetSemantics {
        contentDescription = "Valoracion media 4 coma 2 sobre 5"
    },
) {
    repeat(5) { i -> Icon(estrellaPara(i), contentDescription = null) }
    Text("4,2")
}
