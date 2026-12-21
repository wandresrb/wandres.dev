import kotlin.reflect.full.*

val k = Pedido::class

k.memberProperties          // propiedades propias y heredadas
k.declaredMemberProperties  // solo las declaradas aqui
k.memberFunctions           // funciones propias y heredadas
k.constructors              // todos los constructores
k.primaryConstructor        // el primario, o nulo si no lo hay
k.supertypes                // supertipos con argumentos genericos
k.sealedSubclasses          // subclases directas si la clase es sellada
k.objectInstance            // la instancia unica si es una declaracion de objeto
k.isData                    // marcas del compilador conservadas en el metadato
