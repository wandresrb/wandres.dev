// Lo que el runtime hace por ti cuando `ref` resulta ser remota
var inv = sistema.makeInvocationEncoder()
try inv.recordArgument(RemoteCallArgument(value: 19.5, label: "a", name: "grados"))
try inv.recordReturnType(Void.self)
try inv.recordErrorType(Never.self)
try inv.doneRecording()

let resultado = try await sistema.remoteCall(
    on: ref,
    target: RemoteCallTarget("nombre mangled del metodo"),
    invocation: &inv,
    throwing: Never.self,
    returning: Double.self
)
