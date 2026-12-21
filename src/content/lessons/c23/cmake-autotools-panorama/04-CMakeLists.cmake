cmake_minimum_required(VERSION 3.28)
project(demo LANGUAGES C)

set(CMAKE_C_STANDARD 23)
set(CMAKE_C_STANDARD_REQUIRED ON)

add_library(nucleo STATIC src/parser.c src/util.c)
target_include_directories(nucleo PUBLIC include)
target_compile_options(nucleo PRIVATE -Wall -Wextra)

add_executable(prog src/main.c)
target_link_libraries(prog PRIVATE nucleo)
