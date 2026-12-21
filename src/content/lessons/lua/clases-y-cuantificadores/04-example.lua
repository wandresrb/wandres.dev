local id = "temp_2 = valor_3"
print(id:match("[%a_][%w_]*"))       --> temp_2   (identificador clasico)
print(id:match("[^%s=]+"))           --> temp_2   (todo menos espacio o igual)
print(("nota: 7,5"):match("[0-9,]+")) --> 7,5
print(("a-b"):match("[%a%-]+"))      --> a-b      (guion escapado, literal)
