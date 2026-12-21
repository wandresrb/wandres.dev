guard let enumDecl = declaration.as(EnumDeclSyntax.self) else { return [] }
let casos = enumDecl.memberBlock.members
    .compactMap { $0.decl.as(EnumCaseDeclSyntax.self) }
    .flatMap { $0.elements }
