protocol DistributedActorSystem: Sendable {
    associatedtype ActorID: Hashable & Sendable & Codable
    associatedtype InvocationEncoder: DistributedTargetInvocationEncoder
    associatedtype InvocationDecoder: DistributedTargetInvocationDecoder
    associatedtype SerializationRequirement
    associatedtype ResultHandler: DistributedTargetInvocationResultHandler

    func assignID<Act>(_ actorType: Act.Type) -> ActorID
    func actorReady<Act>(_ actor: Act)
    func resignID(_ id: ActorID)
    func resolve<Act>(id: ActorID, as actorType: Act.Type) throws -> Act?
    func makeInvocationEncoder() -> InvocationEncoder
    // remoteCall y remoteCallVoid: los añade el compilador con requisitos
    // que el sistema de tipos actual no puede expresar directamente.
}
