android {
    lint {
        error += setOf("ContentDescription", "ClickableViewAccessibility")
        abortOnError = true
    }
}
