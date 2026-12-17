# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(angola_bilhete_de_identidade LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(angola_bilhete_de_identidade STATIC src/angola_bilhete_de_identidade.c)
target_include_directories(angola_bilhete_de_identidade PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(angola_bilhete_de_identidade PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_angola_bilhete_de_identidade tests/test_angola_bilhete_de_identidade.c)
  target_link_libraries(test_angola_bilhete_de_identidade PRIVATE angola_bilhete_de_identidade)
  if(NOT MSVC)
    target_compile_options(test_angola_bilhete_de_identidade PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_angola_bilhete_de_identidade COMMAND test_angola_bilhete_de_identidade)
endif()
