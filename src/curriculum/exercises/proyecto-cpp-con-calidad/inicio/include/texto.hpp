#pragma once
#include <string>
#include <string_view>
#include <vector>

std::vector<std::string> partir(std::string_view texto, char separador);

// El estándar con que se compiló lib/heredado.cpp.
int estandar_heredado();
