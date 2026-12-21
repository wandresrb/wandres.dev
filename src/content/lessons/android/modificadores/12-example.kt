private class SubrayadoNode(var color: Color) : Modifier.Node(), DrawModifierNode {
    override fun ContentDrawScope.draw() {
        drawContent()
        drawLine(color, Offset(0f, size.height), Offset(size.width, size.height))
    }
}

private data class SubrayadoElement(val color: Color) : ModifierNodeElement<SubrayadoNode>() {
    override fun create() = SubrayadoNode(color)
    override fun update(node: SubrayadoNode) { node.color = color }
}

fun Modifier.subrayado(color: Color): Modifier = this then SubrayadoElement(color)
