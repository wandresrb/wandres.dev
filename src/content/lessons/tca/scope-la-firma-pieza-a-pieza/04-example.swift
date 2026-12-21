public struct Scope<ParentState, ParentAction, Child: Reducer>: Reducer {
  public init(
    state toChildState: WritableKeyPath<ParentState, Child.State>,
    action toChildAction: CaseKeyPath<ParentAction, Child.Action>,
    @ReducerBuilder<Child.State, Child.Action> child: () -> Child
  )
}
