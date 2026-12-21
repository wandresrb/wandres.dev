fun etiquetar(n: Int): String {
    val sb = StringBuffer()      // sincronizado por contrato
    sb.append("id-").append(n)
    return sb.toString()         // no escapa: los bloqueos se eliminan
}
