@Test fun elInterruptorAnunciaSuEstado() {
    rule.setContent { FilaDeNotificaciones() }

    rule.onNodeWithText("Notificaciones")
        .assert(SemanticsMatcher.expectValue(
            SemanticsProperties.StateDescription, "Silenciado"))
        .performClick()

    rule.onNodeWithText("Notificaciones")
        .assert(SemanticsMatcher.expectValue(
            SemanticsProperties.StateDescription, "Activo"))
}
