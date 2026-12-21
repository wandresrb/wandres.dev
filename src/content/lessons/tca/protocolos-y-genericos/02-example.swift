public protocol Reducer<State, Action> {
  associatedtype State
  associatedtype Action
  associatedtype Body: Reducer<State, Action>

  @ReducerBuilder<State, Action>
  var body: Body { get }

  func reduce(into state: inout State, action: Action) -> Effect<Action>
}
