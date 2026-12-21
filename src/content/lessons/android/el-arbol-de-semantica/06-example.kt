val EstadoDeCarga = SemanticsPropertyKey<String>("EstadoDeCarga")
var SemanticsPropertyReceiver.estadoDeCarga by EstadoDeCarga

Modifier.semantics { estadoDeCarga = "reintentando" }
