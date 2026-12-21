print(("aaa!"):match("%a%a-"))     --> a    (una obligatoria, el resto perezoso)
print(("aaa!"):match("%a%a*"))     --> aaa  (una obligatoria, el resto codicioso)
