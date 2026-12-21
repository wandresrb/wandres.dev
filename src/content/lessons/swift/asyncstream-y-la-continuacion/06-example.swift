func yield(_ value: Element) -> YieldResult   // el resultado es descartable
// .enqueued(remaining: Int)  el elemento entro en el bufer
// .dropped(Element)          la politica de bufer lo descarto
// .terminated                el flujo ya habia terminado
