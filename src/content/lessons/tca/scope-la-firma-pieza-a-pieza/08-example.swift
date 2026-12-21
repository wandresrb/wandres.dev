public func reduce(
  into state: inout ParentState,
  action: ParentAction
) -> Effect<ParentAction> {
  guard let childAction = action[case: toChildAction]
  else { return .none }

  return self.child
    .reduce(into: &state[keyPath: toChildState], action: childAction)
    .map { toChildAction($0) }
}
