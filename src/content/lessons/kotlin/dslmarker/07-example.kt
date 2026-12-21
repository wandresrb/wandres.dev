@DslMarker
@Target(AnnotationTarget.CLASS, AnnotationTarget.TYPE)
annotation class HtmlDsl

@HtmlDsl class HtmlBuilder { /* ... */ }
@HtmlDsl class HeadBuilder { /* ... */ }
@HtmlDsl class BodyBuilder { /* ... */ }
