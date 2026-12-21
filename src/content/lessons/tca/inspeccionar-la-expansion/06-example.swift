// 1. Atributo añadido al enum de acciones
@CasePathable
@dynamicMemberLookup
enum Action { case incrementar }

// 2. Atributo añadido a la propiedad body
@ReducerBuilder<State, Action>
var body: some ReducerOf<Self> { ... }

// 3. Extensión de conformidad emitida aparte
extension Contador: ComposableArchitecture.Reducer {}
