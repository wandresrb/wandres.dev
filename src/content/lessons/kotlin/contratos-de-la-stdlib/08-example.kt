// esquema de las validaciones de la biblioteca
contract { returns() implies (valor) }              // require, check
contract { returns() implies (valor != null) }      // requireNotNull, checkNotNull
contract { returnsNotNull() implies (t != null) }   // forma sobre el retorno
