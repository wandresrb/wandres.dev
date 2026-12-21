val nombres = mutableListOf("Ada", "Grace")
nombres.add("Barbara")            // legal: el objeto muta felizmente
// nombres = mutableListOf()      // error: la referencia es definitiva

var otros = listOf("Ada")
otros = listOf("Ada", "Grace")    // legal: reasignas el nombre
// otros.add("Barbara")           // error: List no expone add
