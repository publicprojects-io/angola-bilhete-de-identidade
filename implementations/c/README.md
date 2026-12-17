# angola-bilhete-de-identidade-with-c

Validate the **Identity Card Number (BI)** of **Angola** — Número do Bilhete de Identidade (BI) (Angola) — in C.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C twin of the Rust crate [`angola-bilhete-de-identidade`](https://github.com/publicprojects-io/angola-bilhete-de-identidade/tree/main/implementations/rust): same rules, same results.

## Introduction

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

**Where to find it:** Printed on the Angolan identity card (Bilhete de Identidade) issued by the national identification services, and used as the tax number on AGT documents.

| | |
|---|---|
| Country | Angola, ISO 3166 code `AO` |
| Identifier | Identity Card Number (BI) |
| Native name | Número do Bilhete de Identidade (BI) |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

Copy `include/angola_bilhete_de_identidade.h` and `src/angola_bilhete_de_identidade.c` into your project, or build the static library:

```sh
make            # build/libangola_bilhete_de_identidade.a
make test       # unit tests, worked examples, README examples, and a sanitizer run
```

or with CMake:

```sh
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

The library needs a C11 compiler and nothing else: no allocation in the common case, no global state, no locale. Include it as `#include "angola_bilhete_de_identidade.h"`.

## Quick start

```c
#include "angola_bilhete_de_identidade.h"

/* A well-formed value passes. */
angola_bilhete_de_identidade_validate("000000000LA000"); /* ANGOLA_BILHETE_DE_IDENTIDADE_OK */
angola_bilhete_de_identidade_is_valid("000000000LA000"); /* true */

/* A malformed value fails with the rule it broke. */
angola_bilhete_de_identidade_validate("§00000000LA000"); /* ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS */
```

## Tutorial

### 1. Validate what the user typed

```c
#include <assert.h>
#include "angola_bilhete_de_identidade.h"

void example_validate(void) {
    const char *typed = "000000000LA000";
    if (angola_bilhete_de_identidade_validate(typed) == ANGOLA_BILHETE_DE_IDENTIDADE_OK) {
        /* Accept the value. */
    }
    assert(angola_bilhete_de_identidade_is_valid(typed));
}
```

### 2. Tell the user what is wrong

```c
#include <assert.h>
#include <string.h>
#include "angola_bilhete_de_identidade.h"

static const char *message(angola_bilhete_de_identidade_result result) {
    switch (result) {
    case ANGOLA_BILHETE_DE_IDENTIDADE_OK:
        return "";
    case ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS:
        return "This number contains characters that are not allowed.";
    case ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH:
        return "This number has the wrong number of characters.";
    case ANGOLA_BILHETE_DE_IDENTIDADE_CHECKSUM:
        return "This number looks mistyped: its check digit does not match.";
    case ANGOLA_BILHETE_DE_IDENTIDADE_DATE:
        return "The date of birth in this number is not a real date.";
    case ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE:
        return "This number does not follow the issuing rules.";
    }
    return "This number is not valid.";
}

void example_message(void) {
    assert(strcmp(message(angola_bilhete_de_identidade_validate("§00000000LA000")), "This number contains characters that are not allowed.") == 0);
}
```

### 3. Keep the validated value

```c
#include <assert.h>
#include <string.h>
#include "angola_bilhete_de_identidade.h"

void example_parse(void) {
    angola_bilhete_de_identidade_value id;
    if (angola_bilhete_de_identidade_parse("000000000LA000", &id) == ANGOLA_BILHETE_DE_IDENTIDADE_OK) {
        /* id.compact holds the compact form, ready to store. */
        assert(strcmp(id.compact, "000000000LA000") == 0);
    }
}
```

### 4. Normalize before storing

```c
#include <assert.h>
#include <string.h>
#include "angola_bilhete_de_identidade.h"

void example_compact(void) {
    char out[64];
    /* Returns the length the compact form needs, like snprintf. */
    size_t needed = angola_bilhete_de_identidade_compact("000000000LA000", out, sizeof out);
    assert(needed < sizeof out);
    assert(strcmp(out, "000000000LA000") == 0);
}
```

### 5. Check many values at once

```c
#include <assert.h>
#include "angola_bilhete_de_identidade.h"

void example_many(void) {
    const char *inputs[] = {"000000000LA000", "§00000000LA000", ""};
    size_t accepted = 0;
    size_t problems = 0;
    for (size_t i = 0; i < sizeof inputs / sizeof inputs[0]; i++) {
        if (angola_bilhete_de_identidade_is_valid(inputs[i])) {
            accepted++;
        } else {
            problems++;
        }
    }
    assert(accepted == 1 && problems == 2);
}
```

### 6. Describe an invalid value

```c
#include <assert.h>
#include <string.h>
#include "angola_bilhete_de_identidade.h"

void example_describe(void) {
    angola_bilhete_de_identidade_result result = angola_bilhete_de_identidade_validate("§00000000LA000");
    assert(result == ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS);
    /* The description names the rule; it never contains any part of the input. */
    assert(strcmp(angola_bilhete_de_identidade_describe(result), "characters that cannot appear in this identifier") == 0);
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `000000000LA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_OK` |
| `000000000LA00` | `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH` |
| `00000000ALA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` |
| `000000000LA00A` | `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` |
| `12345678901000` | `ANGOLA_BILHETE_DE_IDENTIDADE_OK` |
| `§00000000LA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS` |

## Format

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

## Validation rules

Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00000000LA000` |
| `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH` | too few or too many characters once separators are removed | `000000000LA00` |
| `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00000000ALA000` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `angola_bilhete_de_identidade_result angola_bilhete_de_identidade_validate(const char *value)` | Check a value: `ANGOLA_BILHETE_DE_IDENTIDADE_OK`, or the kind of the first rule it broke. |
| `bool angola_bilhete_de_identidade_is_valid(const char *value)` | Check a value when only yes or no matters. |
| `size_t angola_bilhete_de_identidade_compact(const char *value, char *out, size_t out_size)` | Write the normalized form that is validated and stored; returns the length it needs, like `snprintf`. |
| `angola_bilhete_de_identidade_validate_n`, `angola_bilhete_de_identidade_is_valid_n`, `angola_bilhete_de_identidade_compact_n` | The same, for a string given by pointer and length (which may hold NUL bytes). |
| `angola_bilhete_de_identidade_result angola_bilhete_de_identidade_parse(const char *value, angola_bilhete_de_identidade_value *out)` | Validate and keep the compact form in a `angola_bilhete_de_identidade_value`. |
| `const char *angola_bilhete_de_identidade_describe(angola_bilhete_de_identidade_result result)` | A short description of the rule, which never contains any part of the input. |
| `angola_bilhete_de_identidade_result` | `ANGOLA_BILHETE_DE_IDENTIDADE_OK` (0), `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS`, `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH`, `ANGOLA_BILHETE_DE_IDENTIDADE_CHECKSUM`, `ANGOLA_BILHETE_DE_IDENTIDADE_DATE`, `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE`. |

Every function is total over NUL-terminated strings, of any length and any bytes, and never reads or writes out of bounds. A `NULL` value is rejected as `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS` (and compacts to the empty string). Every public symbol starts with `angola_bilhete_de_identidade_` or `ANGOLA_BILHETE_DE_IDENTIDADE_`, so this library links together with the other libraries of its family. Full documentation is in the Doxygen comments of `include/angola_bilhete_de_identidade.h`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Built with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`, and tested under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests, as the Rust crate's.
- **No allocation in the common case.** The compact form is built in a 256-byte stack buffer; only a compact form longer than that (far beyond any identifier) is built on the heap, so even a very long string gets exactly the Rust crate's answer.
- **Same as Rust.** Results match the Rust crate `angola-bilhete-de-identidade` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
make test    # unit tests, worked examples, README examples, sanitizer run
make clean
```

## References

- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)
- [Specification](spec/index.md)
- Lily Design System `angola-bilhete-de-identidade-input` and `angola-bilhete-de-identidade-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
