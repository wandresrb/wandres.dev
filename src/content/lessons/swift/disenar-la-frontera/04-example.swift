public final class Compresor {
    private let ctx: OpaquePointer

    public init() throws {
        guard let c = zctx_new() else { throw ErrorZ.sinMemoria }
        ctx = c
    }

    deinit { zctx_free(ctx) }
}
