-- .luacheckrc: la alternativa clasica, con la tabla vim declarada a mano
std = "luajit"
globals = { "vim" }
ignore = { "212/self", "631" }        -- argumento self sin usar, linea demasiado larga
