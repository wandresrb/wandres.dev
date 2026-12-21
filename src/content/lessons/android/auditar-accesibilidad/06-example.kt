@Before fun activarChequeos() {
    AccessibilityChecks.enable()
        .setRunChecksFromRootView(true)
        .setSuppressingResultMatcher(
            matchesViews(withId(R.id.legacy_banner)))
}
