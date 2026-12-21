import JavaScriptKit

let documento = JSObject.global.document
var boton = documento.createElement("button")
boton.innerText = "Pulsa"
boton.onclick = JSClosure { _ in
    JSObject.global.console.log("hola desde Swift")
    return .undefined
}
_ = documento.body.appendChild(boton)
