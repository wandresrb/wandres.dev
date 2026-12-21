@Composable
fun ListaDeChats(chats: List<Chat>) {
    chats.forEach { chat ->
        // sin clave, dos chats distintos pueden reclamar el mismo hueco guardado
        var borrador by rememberSaveable(key = chat.id) { mutableStateOf("") }
        FilaDeChat(chat, borrador, alEscribir = { borrador = it })
    }
}
