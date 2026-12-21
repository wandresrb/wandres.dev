-- Los primitivos: cada uno acepta una sola forma
string : Decoder String
int    : Decoder Int
float  : Decoder Float
bool   : Decoder Bool

-- Y se ejecutan igual que cualquier otro plan
decodeString string "\"Ada\""   -- Ok "Ada"
decodeString int    "\"42\""    -- Err: se esperaba un entero
decodeString int    "42"        -- Ok 42
