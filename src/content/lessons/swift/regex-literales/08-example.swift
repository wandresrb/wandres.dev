let emoji = "👍🏽"                  // pulgar mas modificador de tono

print(emoji.wholeMatch(of: /./) != nil)      // true, un grafema
print(emoji.wholeMatch(of: /../) != nil)     // false

let porEscalar = /../.matchingSemantics(.unicodeScalar)
print(emoji.wholeMatch(of: porEscalar) != nil)   // true, dos escalares

let flexible = /hola mundo/
  .ignoresCase()
  .dotMatchesNewlines()
  .repetitionBehavior(.reluctant)
