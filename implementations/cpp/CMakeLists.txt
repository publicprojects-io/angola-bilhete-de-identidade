cmake_minimum_required(VERSION 3.16)

project(angola_bilhete_de_identidade
  VERSION 0.1.0
  DESCRIPTION "Validate the Identity Card Number (BI) of Angola"
  HOMEPAGE_URL "https://github.com/publicprojects-io/angola-bilhete-de-identidade/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::angola_bilhete_de_identidade to get the include path and C++17.
add_library(angola_bilhete_de_identidade INTERFACE)
add_library(publicprojects::angola_bilhete_de_identidade ALIAS angola_bilhete_de_identidade)
target_include_directories(angola_bilhete_de_identidade INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(angola_bilhete_de_identidade INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(angola_bilhete_de_identidade CONFIG REQUIRED) provides publicprojects::angola_bilhete_de_identidade.
install(TARGETS angola_bilhete_de_identidade EXPORT angola_bilhete_de_identidade-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT angola_bilhete_de_identidade-targets
  FILE angola_bilhete_de_identidadeConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/angola_bilhete_de_identidade)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_angola_bilhete_de_identidade tests/test_angola_bilhete_de_identidade.cpp tests/second_unit.cpp)
    target_link_libraries(test_angola_bilhete_de_identidade PRIVATE publicprojects::angola_bilhete_de_identidade)
    set_target_properties(test_angola_bilhete_de_identidade PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_angola_bilhete_de_identidade PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_angola_bilhete_de_identidade PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_angola_bilhete_de_identidade COMMAND test_angola_bilhete_de_identidade)
  endif()
endif()
