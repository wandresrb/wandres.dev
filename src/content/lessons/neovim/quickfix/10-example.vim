:grep! miVariable src/                  " 1. llenar
:copen                                  " 2. REVISAR
:Cfilter! /test\//                      " 2b. y reducir
:cdo s/miVariable/miNuevo/ge | update   " 3. aplicar y guardar
