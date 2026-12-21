case .binding(\.nombre):   state.tocados.insert(.nombre); state.errorRemoto[.nombre] = nil; return .none
case .binding(\.correo):   state.tocados.insert(.correo); state.errorRemoto[.correo] = nil; return .none
case .binding(\.edad):     state.tocados.insert(.edad);   state.errorRemoto[.edad] = nil;   return .none
case .binding:             return .none
