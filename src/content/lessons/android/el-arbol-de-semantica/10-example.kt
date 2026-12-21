@get:Rule val rule = createComposeRule()

@Test fun volcarElArbol() {
    rule.setContent { PantallaDeConversaciones() }
    rule.onRoot(useUnmergedTree = true).printToLog("SEMANTICA")
    rule.onRoot().printToLog("SEMANTICA_FUSIONADA")
}
