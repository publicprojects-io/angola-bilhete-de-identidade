# Spec: Identity Card Number (BI) (Angola) — C

- **Package**: `angola-bilhete-de-identidade-with-c`
- **Source**: [`src/angola_bilhete_de_identidade.c`](../src/angola_bilhete_de_identidade.c)
- **Status**: implemented
- **Twin**: the Rust crate `angola-bilhete-de-identidade`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `angola-bilhete-de-identidade` components and validator; [National identification number](https://en.wikipedia.org/wiki/National_identification_number)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Angola |
| ISO 3166 code | `AO` |
| Identifier | Identity Card Number (BI) |
| Native name | Número do Bilhete de Identidade (BI) |
| Check digit | none published |

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

Where a person finds it: Printed on the Angolan identity card (Bilhete de Identidade) issued by the national identification services, and used as the tax number on AGT documents.

## Format

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

## Normalization

### `size_t angola_bilhete_de_identidade_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `000000000LA000` | `000000000LA000` |

## Contract

### `angola_bilhete_de_identidade_result angola_bilhete_de_identidade_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.
- The rules are tried in this order and the first broken is returned:

1. `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH`: too few or too many characters once separators are removed.
3. `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `ANGOLA_BILHETE_DE_IDENTIDADE_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `ANGOLA_BILHETE_DE_IDENTIDADE_OK`, `Err(Error::K)` ↔ `ANGOLA_BILHETE_DE_IDENTIDADE_K`).

- `angola_bilhete_de_identidade_validate` returns `ANGOLA_BILHETE_DE_IDENTIDADE_OK` (zero) or exactly one of the five error kinds; `NULL` gives `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS`.
- `angola_bilhete_de_identidade_is_valid(x)` is true exactly when `angola_bilhete_de_identidade_validate(x)` is `ANGOLA_BILHETE_DE_IDENTIDADE_OK`.
- `angola_bilhete_de_identidade_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `angola_bilhete_de_identidade_parse(x, &v)` returns what `angola_bilhete_de_identidade_validate(x)` returns; on `ANGOLA_BILHETE_DE_IDENTIDADE_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `angola_bilhete_de_identidade_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH` | `the wrong number of characters` | yes |
| `ANGOLA_BILHETE_DE_IDENTIDADE_CHECKSUM` | `the check digit or check letter does not match` | no |
| `ANGOLA_BILHETE_DE_IDENTIDADE_DATE` | `an embedded date that is not a real calendar date` | no |
| `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `000000000LA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_OK` |
| `000000000LA00` | `ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH` |
| `00000000ALA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` |
| `000000000LA00A` | `ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE` |
| `12345678901000` | `ANGOLA_BILHETE_DE_IDENTIDADE_OK` |
| `§00000000LA000` | `ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/angola_bilhete_de_identidade.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)
- Lily Design System `angola-bilhete-de-identidade-input` and `angola-bilhete-de-identidade-view` component documentation.
